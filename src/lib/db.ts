
import dbConnect, { Task, User } from './mongodb';
import { DARRecord, PropertyData, LeaseData, PodcastData } from '@/types/property';
import fs from 'fs/promises';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');
const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

// --- Helper for FS ---
async function readJson(filePath: string): Promise<any[]> {
    try {
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function writeJson(filePath: string, data: any[]) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// --- RECORDS (Microsites) ---

export async function getRecords(ownerAddress?: string, userId?: string): Promise<DARRecord[]> {
    const conn = await dbConnect();

    // MONGODB PATH
    if (conn) {
        try {
            const query: any = {};
            if (userId && ownerAddress) {
                query.$or = [{ userId }, { ownerAddress: ownerAddress.toLowerCase() }];
            } else if (userId) {
                query.userId = userId;
            } else if (ownerAddress) {
                query.ownerAddress = ownerAddress.toLowerCase();
            }

            const docs = await Task.find(query).sort({ createdAt: -1 }).lean();
            return docs.map((doc: any) => mapDocToRecord(doc));
        } catch (e) {
            console.error("Mongo fetch failed, falling back to FS:", e);
        }
    }

    // FS FALLBACK
    const records = await readJson(DB_FILE);
    return records.filter((r: DARRecord) => {
        if (userId && r.userId === userId) return true;
        if (ownerAddress && r.ownerAddress?.toLowerCase() === ownerAddress.toLowerCase()) return true;
        return false;
    });
}

export async function getRecord(id: string): Promise<DARRecord | null> {
    const conn = await dbConnect();

    if (conn) {
        try {
            console.log(`Searching DB for ID: ${id}`);
            const doc = await Task.findById(id).lean();
            if (doc) {
                console.log(`Found DB record for ID: ${id}`);
                return mapDocToRecord(doc);
            }
            console.log(`No DB record found for ID: ${id}`);
        } catch (e) {
            console.error(`Error searching DB for ID: ${id}`, e);
        }
    }

    console.log(`Falling back to FS for ID: ${id}`);
    const records = await readJson(DB_FILE);
    const record = records.find((r: DARRecord) => r.id === id) || null;
    if (record) {
        console.log(`Found FS record for ID: ${id}`);
    } else {
        console.log(`No FS record found for ID: ${id}`);
    }
    return record;
}

export async function saveRecord(record: DARRecord): Promise<void> {
    console.log(`[DB] Saving Record ${record.id} with data:`, JSON.stringify(record.data));
    const conn = await dbConnect();

    // Logic to determine address/descriptor
    let propertyAddress = "";
    if (record.agentType === 'property') {
        propertyAddress = (record.data as any)?.address;
    } else if (record.agentType === 'lease') {
        propertyAddress = (record.leaseData as any)?.tenantName;
    } else if (record.agentType === 'podcast') {
        propertyAddress = record.podcastData?.title || "Podcast Analysis";
    }

    const updateData: any = {
        userId: record.userId,
        ownerAddress: record.ownerAddress?.toLowerCase(),
        propertyAddress: propertyAddress,
        agentType: record.agentType || 'property',
        data: record.agentType === 'lease' ? record.leaseData : (record.agentType === 'podcast' ? record.podcastData : record.data),
        rawText: record.rawText,
        payment: record.payment,
        status: record.status || 'complete'
    };

    if (record.agentType === 'podcast') {
        updateData.micrositeUrl = `/podcast/${record.id}`;
    } else if (record.agentType === 'lease') {
        updateData.micrositeUrl = `/lease/${record.id}`;
    } else {
        updateData.micrositeUrl = `/site/${record.id}`;
    }

    if (conn) {
        try {
            if (record.id && record.id.length === 24) {
                await Task.findByIdAndUpdate(record.id, updateData, { upsert: true, new: true });
            } else {
                const newDoc = new Task(updateData);
                await newDoc.save();
                record.id = newDoc._id.toString();
                // Update URL now that we have the ID
                const finalUrl = record.agentType === 'lease' ? `/lease/${record.id}` : `/site/${record.id}`;
                await Task.findByIdAndUpdate(record.id, { micrositeUrl: finalUrl });
            }
            return;
        } catch (e) { console.error("Mongo save failed, using FS", e); }
    }

    // FS Save
    const records = await readJson(DB_FILE);
    if (record.id) {
        const idx = records.findIndex((r: any) => r.id === record.id);
        if (idx >= 0) {
            records[idx] = { ...records[idx], ...updateData, id: record.id, projectId: record.projectId };
        } else {
            records.push({ ...updateData, id: record.id, projectId: record.projectId, createdAt: new Date().toISOString() });
        }
    } else {
        record.id = Date.now().toString();
        records.push({ ...updateData, id: record.id, projectId: record.projectId, createdAt: new Date().toISOString() });
    }
    await writeJson(DB_FILE, records);
}

export async function updateRecord(id: string, walletAddress: string, data: Partial<DARRecord>): Promise<boolean> {
    const conn = await dbConnect();

    const updateMap: any = {};
    if (data.leaseData) updateMap.data = data.leaseData;
    if (data.podcastData) updateMap.data = data.podcastData;
    if (data.data) updateMap.data = data.data;
    if (data.status) updateMap.status = data.status;

    if (conn) {
        try {
            const query = { _id: id, ownerAddress: walletAddress.toLowerCase() };
            const result = await Task.findOneAndUpdate(query, updateMap, { new: true });
            return !!result;
        } catch (e) {
            console.error("Mongo updateRecord failed", e);
        }
    }

    // FS Fallback
    const records = await readJson(DB_FILE);
    const idx = records.findIndex((r: any) => r.id === id && r.ownerAddress?.toLowerCase() === walletAddress.toLowerCase());
    if (idx >= 0) {
        records[idx] = { ...records[idx], ...updateMap };
        await writeJson(DB_FILE, records);
        return true;
    }
    return false;
}

// --- USERS ---

export interface UserRecord {
    _id?: string;
    walletAddress?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    password?: string; // Hashed password
    credits: number;
    plan: string;
    transactions?: {
        type: 'spend' | 'recharge';
        amount: number;
        description: string;
        date: string;
        metadata?: any;
    }[];
    processedPayments?: string[];
    onboardingCompleted?: boolean;
}

export async function getUser(identifier: string): Promise<UserRecord | null> {
    const conn = await dbConnect();
    const isEmail = identifier.includes('@');
    const isMongoId = identifier.length === 24 && /^[0-9a-fA-F]+$/.test(identifier);

    let query;
    if (isMongoId) {
        query = { _id: identifier };
    } else if (isEmail) {
        query = { email: identifier };
    } else {
        query = { walletAddress: identifier.toLowerCase() };
    }

    if (conn) {
        try {
            // Need to select password explicitly if we want to verify it
            // Mongoose: +password to select excluded field
            let user = await User.findOne(query).select('+passwordHash');

            // If fetching by wallet and not found, create (legacy behavior for credits)
            // ONLY create if looking up by Wallet Address, NOT by ID or Email
            if (!user && !isEmail && !isMongoId) {
                user = await User.create({ walletAddress: identifier.toLowerCase() });
            }
            if (!user) return null;

            return {
                _id: user._id.toString(),
                walletAddress: user.walletAddress,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                password: user.passwordHash,
                credits: user.credits,
                plan: user.plan,
                transactions: user.transactions || [],
                processedPayments: user.processedPayments || [],
                onboardingCompleted: user.onboardingCompleted
            };
        } catch (e) {
            console.error("Mongo User fetch failed", e);
        }
    }

    // FS Fallback
    const users = await readJson(USERS_FILE);
    // isMongoId already defined at top of function

    let user = users.find((u: any) =>
        (isMongoId && u._id === identifier) ||
        (!isMongoId && isEmail && u.email === identifier) ||
        (!isMongoId && !isEmail && u.walletAddress?.toLowerCase() === identifier.toLowerCase())
    );

    if (!user && !isEmail && !isMongoId) {
        user = { walletAddress: identifier.toLowerCase(), credits: 2, plan: 'starter', transactions: [] };
        users.push(user);
        await writeJson(USERS_FILE, users);
    }
    return user || null;
}

export async function updateUser(identifier: string, data: Partial<UserRecord>): Promise<UserRecord | null> {
    const conn = await dbConnect();
    const isEmail = identifier.includes('@');
    // If identifier is ID (mongo ID), handle that?
    // For now, assume email or wallet. 
    // Actually update-profile logic passes ID sometimes? 
    // Let's stick to email/wallet for now as "identifier".

    // BUT wait, `update-profile` tries to update by `user._id` if session exists.
    // Let's allow identifier to be ID too if it looks like one?
    const isMongoId = identifier.length === 24 && /^[0-9a-fA-F]+$/.test(identifier);

    const query = isMongoId ? { _id: identifier } : (isEmail ? { email: identifier } : { walletAddress: identifier.toLowerCase() });

    if (conn) {
        try {
            const user = await User.findOne(query);
            if (!user) return null;

            if (data.firstName !== undefined) user.firstName = data.firstName;
            if (data.lastName !== undefined) user.lastName = data.lastName;
            if (data.email !== undefined) user.email = data.email;
            if (data.password !== undefined) user.passwordHash = data.password;
            if (data.walletAddress !== undefined) user.walletAddress = data.walletAddress.toLowerCase();
            if (data.onboardingCompleted !== undefined) user.onboardingCompleted = data.onboardingCompleted;

            // Merge logic support not here, doing basic field updates.

            await user.save();
            return {
                _id: user._id.toString(),
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                credits: user.credits,
                walletAddress: user.walletAddress,
                onboardingCompleted: user.onboardingCompleted,
                plan: user.plan
            } as UserRecord;

        } catch (e) { console.error("Mongo User update failed", e); }
    }

    // FS Fallback
    const users = await readJson(USERS_FILE);
    const idx = users.findIndex((u: any) =>
        (isMongoId && u._id === identifier) ||
        (!isMongoId && isEmail && u.email === identifier) ||
        (!isMongoId && !isEmail && u.walletAddress?.toLowerCase() === identifier.toLowerCase())
    );

    if (idx >= 0) {
        if (data.firstName !== undefined) users[idx].firstName = data.firstName;
        if (data.lastName !== undefined) users[idx].lastName = data.lastName;
        if (data.email !== undefined) users[idx].email = data.email;
        if (data.password !== undefined) users[idx].password = data.password;
        if (data.walletAddress !== undefined) users[idx].walletAddress = data.walletAddress.toLowerCase();
        if (data.onboardingCompleted !== undefined) users[idx].onboardingCompleted = data.onboardingCompleted;

        await writeJson(USERS_FILE, users);
        return users[idx];
    }
    return null;
}

export async function updateUserCredits(identifier: string, amount: number, plan?: string, paymentId?: string): Promise<UserRecord | null> {
    const conn = await dbConnect();
    const isRecharge = amount > 0;
    const type = isRecharge ? 'recharge' : 'spend';
    const description = isRecharge ? (paymentId ? `Credit Purchase` : `System Top-up`) : `Service Usage`;
    const isEmail = identifier.includes('@');
    const isMongoId = identifier.length === 24 && /^[0-9a-fA-F]+$/.test(identifier);

    const query = isMongoId ? { _id: identifier } : (isEmail ? { email: identifier } : { walletAddress: identifier.toLowerCase() });

    const newTransaction = {
        type,
        amount: Math.abs(amount),
        description,
        date: new Date(),
        metadata: { paymentId }
    };

    if (conn) {
        try {
            // Check if payment was already processed
            if (paymentId) {
                // Determine user to check processed payments
                const existingUser = await User.findOne({
                    ...query,
                    processedPayments: paymentId
                });
                if (existingUser) {
                    console.log(`Payment ${paymentId} already processed for ${identifier}. Skipping.`);
                    return {
                        _id: existingUser._id.toString(),
                        walletAddress: existingUser.walletAddress,
                        email: existingUser.email,
                        firstName: existingUser.firstName,
                        lastName: existingUser.lastName,
                        credits: existingUser.credits,
                        plan: existingUser.plan,
                        transactions: existingUser.transactions || [],
                        processedPayments: existingUser.processedPayments || []
                    };
                }
            }

            const update: any = {
                $inc: { credits: amount },
                $push: { transactions: newTransaction }
            };

            if (plan) update.$set = { plan };
            if (paymentId) update.$addToSet = { processedPayments: paymentId };

            // Find and Update
            const user = await User.findOneAndUpdate(
                query,
                update,
                { new: true, upsert: true } // upsert might be risky if we don't know what identifier is, but kept for legacy compat
            );
            return {
                _id: user._id.toString(),
                walletAddress: user.walletAddress,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                credits: user.credits,
                plan: user.plan,
                transactions: user.transactions || []
            };
        } catch (e) { console.error("Mongo User update failed", e); }
    }

    // FS Fallback (Minimal implementation for FS)
    const users = await readJson(USERS_FILE);
    const idx = users.findIndex((u: any) =>
        (isMongoId && u._id === identifier) ||
        (!isMongoId && isEmail && u.email === identifier) ||
        (!isMongoId && !isEmail && u.walletAddress?.toLowerCase() === identifier.toLowerCase())
    );

    let user;
    if (idx >= 0) {
        // Idempotency check for FS
        if (paymentId && users[idx].processedPayments?.includes(paymentId)) {
            return users[idx];
        }

        users[idx].credits = (users[idx].credits || 0) + amount;
        if (plan) users[idx].plan = plan;
        if (paymentId) {
            users[idx].processedPayments = [...(users[idx].processedPayments || []), paymentId];
        }

        // Add transaction to FS
        if (!users[idx].transactions) users[idx].transactions = [];
        users[idx].transactions.push(newTransaction);

        user = users[idx];
    } else {
        // Create new if strictly sending wallet/email? 
        // For simpler logic, we just push a basic record
        user = {
            walletAddress: !isEmail && !isMongoId ? identifier.toLowerCase() : undefined,
            email: isEmail ? identifier : undefined,
            credits: 2 + amount,
            plan: plan || 'starter',
            processedPayments: paymentId ? [paymentId] : [],
            transactions: [newTransaction]
        };
        users.push(user);
    }
    await writeJson(USERS_FILE, users);
    return user;
}


// --- PROJECTS ---

const PROJECTS_FILE = path.join(process.cwd(), 'data', 'projects.json');

export interface ProjectRecord {
    id: string;
    ownerAddress: string;
    name: string;
    address?: string;
    createdAt: string;
}

export async function getProjects(ownerAddress: string): Promise<ProjectRecord[]> {
    const conn = await dbConnect();

    // Mongo
    if (conn) {
        try {
            const { Project } = await import('./mongodb');
            const docs = await Project.find({ ownerAddress: ownerAddress.toLowerCase() }).sort({ createdAt: -1 }).lean();
            return docs.map((d: any) => ({
                id: d._id.toString(),
                ownerAddress: d.ownerAddress,
                name: d.name,
                address: d.address,
                createdAt: d.createdAt.toISOString()
            }));
        } catch (e) { console.error("Mongo Project fetch failed", e); }
    }

    // FS
    const projects = await readJson(PROJECTS_FILE);
    return projects.filter((p: any) => p.ownerAddress.toLowerCase() === ownerAddress.toLowerCase());
}

export async function createProject(data: { ownerAddress: string, name: string, address?: string }): Promise<ProjectRecord> {
    const conn = await dbConnect();

    // Mongo
    if (conn) {
        try {
            const { Project } = await import('./mongodb');
            const newDoc = new Project({
                ownerAddress: data.ownerAddress.toLowerCase(),
                name: data.name,
                address: data.address
            });
            await newDoc.save();
            return {
                id: newDoc._id.toString(),
                ownerAddress: newDoc.ownerAddress,
                name: newDoc.name,
                address: newDoc.address,
                createdAt: newDoc.createdAt.toISOString()
            };
        } catch (e) { console.error("Mongo Project create failed", e); }
    }

    // FS
    const projects = await readJson(PROJECTS_FILE);
    const newProject = {
        id: Date.now().toString(), // Simple ID for FS
        ownerAddress: data.ownerAddress.toLowerCase(),
        name: data.name,
        address: data.address,
        createdAt: new Date().toISOString()
    };
    projects.push(newProject);
    await writeJson(PROJECTS_FILE, projects);
    return newProject;
}

export async function getProjectItems(projectId: string): Promise<DARRecord[]> {
    const conn = await dbConnect();

    // Mongo
    if (conn) {
        try {
            const { Task } = await import('./mongodb');
            // We use 'Microsite' model for DARRecords currently
            const docs = await Task.find({ projectId }).sort({ createdAt: -1 }).lean();
            return docs.map(mapDocToRecord);
        } catch (e) {
            console.error("Mongo item fetch failed", e);
        }
    }

    // FS
    // We need to scan ALL records in db.json for filtering
    const allRecords = await getRecords();
    return allRecords.filter(r => r.projectId === projectId);
}



export async function getProject(id: string): Promise<ProjectRecord | null> {
    const conn = await dbConnect();
    if (conn) {
        try {
            const { Project } = await import('./mongodb');
            const doc = await Project.findById(id).lean();
            if (doc) return {
                id: doc._id.toString(),
                ownerAddress: doc.ownerAddress,
                name: doc.name,
                address: doc.address,
                createdAt: doc.createdAt.toISOString()
            };
        } catch { }
    }

    const projects = await readJson(PROJECTS_FILE);
    return projects.find((p: any) => p.id === id) || null;
}



// --- UTILS ---
function mapDocToRecord(doc: any): DARRecord {
    const data = doc.data || {};
    // Auto-detect agent type if missing
    let agentType = doc.agentType;
    if (!agentType) {
        if (data.tenantName) agentType = 'lease';
        else if (data.script || data.title) agentType = 'podcast';
        else agentType = 'property';
    }

    return {
        id: doc._id.toString(),
        userId: doc.userId,
        agentType: agentType,
        status: doc.status || 'complete',
        projectId: doc.projectId,
        ownerAddress: doc.ownerAddress,
        data: (agentType === 'property' ? data : {}) as PropertyData,
        leaseData: (agentType === 'lease' ? data : undefined) as LeaseData | undefined,
        podcastData: (agentType === 'podcast' ? data : undefined) as PodcastData | undefined,
        rawText: doc.rawText || "",
        payment: doc.payment,
        createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString()
    } as DARRecord;
}

export async function deleteUser(identifier: string): Promise<boolean> {
    const conn = await dbConnect();
    const isEmail = identifier.includes('@');
    const isMongoId = identifier.length === 24 && /^[0-9a-fA-F]+$/.test(identifier);
    const query = isMongoId ? { _id: identifier } : (isEmail ? { email: identifier } : { walletAddress: identifier.toLowerCase() });

    if (conn) {
        try {
            await User.findOneAndDelete(query);
            return true;
        } catch (e) {
            console.error("Mongo delete failed", e);
        }
    }

    // FS Fallback
    const users = await readJson(USERS_FILE);
    const idx = users.findIndex((u: any) =>
        (isMongoId && u._id === identifier) ||
        (!isMongoId && isEmail && u.email === identifier) ||
        (!isMongoId && !isEmail && u.walletAddress?.toLowerCase() === identifier.toLowerCase())
    );

    if (idx >= 0) {
        users.splice(idx, 1);
        await writeJson(USERS_FILE, users);
        return true;
    }
    return false;
}

export async function clearRecords(): Promise<void> {
    const conn = await dbConnect();
    if (conn) {
        try {
            const { Task, Project } = await import('./mongodb');
            await Task.deleteMany({});
            await Project.deleteMany({});
        } catch (e) { console.error("Mongo clear failed", e); }
    }
    await writeJson(DB_FILE, []);
    await writeJson(PROJECTS_FILE, []);
}
