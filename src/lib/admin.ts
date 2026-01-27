
import dbConnect, { User, Task } from './mongodb';
import { UserRecord } from './db';

export interface UserStats extends UserRecord {
    totalRevenue: number; // Real Money Spent (Credits + Direct)
    creditUsage: number; // Credits Consumed
    activityCount: number;
    lastActive: string | null;
}

export async function getAllUsersStats(): Promise<UserStats[]> {
    const conn = await dbConnect();
    if (!conn) {
        return [];
    }

    try {
        const users = await User.find({}).lean();
        // Aggregation for Tasks: Count & Sum of Direct Payments
        const taskStats = await Task.aggregate([
            {
                $group: {
                    _id: "$ownerAddress",
                    count: { $sum: 1 },
                    lastActive: { $max: "$createdAt" },
                    directRevenue: {
                        $sum: { $cond: [{ $ifNull: ["$payment.amount", false] }, { $toDouble: "$payment.amount" }, 0] }
                    }
                }
            }
        ]);

        const taskMap = new Map<string, { count: number, lastActive: Date, directRevenue: number }>();
        taskStats.forEach((t: any) => {
            if (t._id) taskMap.set(t._id.toLowerCase(), { count: t.count, lastActive: t.lastActive, directRevenue: t.directRevenue });
        });

        const safeStats = users.map((user: any) => {
            const address = user.walletAddress.toLowerCase();
            const taskStat = taskMap.get(address) || { count: 0, lastActive: null, directRevenue: 0 };

            // 2. Credit Usage (Credits Out)
            const creditUsage = (user.transactions || [])
                .filter((t: any) => t.type === 'spend')
                .reduce((acc: number, t: any) => acc + (t.amount || 0), 0);

            // Total Revenue = Direct Task Payments only for now
            const totalRevenue = taskStat.directRevenue;

            // Serialize transactions deeply to remove _id and Buffer
            const cleanTransactions = (user.transactions || []).map((t: any) => ({
                type: t.type,
                amount: t.amount,
                description: t.description,
                date: t.date ? new Date(t.date).toISOString() : new Date().toISOString(),
                metadata: t.metadata ? JSON.parse(JSON.stringify(t.metadata)) : undefined
            }));

            return {
                walletAddress: user.walletAddress,
                credits: user.credits,
                plan: user.plan,
                transactions: cleanTransactions,
                processedPayments: user.processedPayments || [],
                totalRevenue,
                creditUsage,
                activityCount: taskStat.count,
                lastActive: taskStat.lastActive ? new Date(taskStat.lastActive).toISOString() : (user.createdAt ? new Date(user.createdAt).toISOString() : null)
            };
        });

        // Double check serialization
        return JSON.parse(JSON.stringify(safeStats));

    } catch (e) {
        console.error("Failed to fetch admin stats", e);
        return [];
    }
}

export async function getUserDetailedStats(walletAddress: string) {
    const conn = await dbConnect();
    if (!conn) return null;

    try {
        const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() }).lean();
        if (!user) return null;

        const tasks = await Task.find({ ownerAddress: walletAddress.toLowerCase() })
            .sort({ createdAt: -1 })
            .lean();

        // Calculate stats
        const creditUsage = (user.transactions || [])
            .filter((t: any) => t.type === 'spend')
            .reduce((acc: number, t: any) => acc + (t.amount || 0), 0);

        const directRevenue = tasks.reduce((acc, t) => {
            const amt = t.payment?.amount ? parseFloat(t.payment.amount) : 0;
            return acc + amt;
        }, 0);

        // Serialize User
        const cleanTransactions = (user.transactions || []).map((t: any) => ({
            type: t.type,
            amount: t.amount,
            description: t.description,
            date: t.date ? new Date(t.date).toISOString() : new Date().toISOString(),
            metadata: t.metadata ? JSON.parse(JSON.stringify(t.metadata)) : undefined
        }));

        const cleanUser = {
            ...user,
            transactions: cleanTransactions,
            totalRevenue: directRevenue,
            creditUsage,
            walletAddress: user.walletAddress,
            _id: user._id.toString(),
            createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : undefined
        };

        // Serialize Activities
        const cleanActivities = tasks.map((t: any) => ({
            id: t._id.toString(),
            agentType: t.agentType,
            status: t.status,
            createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : new Date().toISOString(),
            micrositeUrl: t.micrositeUrl,
            payment: t.payment ? JSON.parse(JSON.stringify(t.payment)) : undefined
        }));

        return JSON.parse(JSON.stringify({
            user: cleanUser,
            activities: cleanActivities
        }));

    } catch (e) {
        console.error("Failed to fetch user details", e);
        return null;
    }
}
