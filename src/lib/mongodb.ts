
import mongoose from 'mongoose';

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = (global as any).mongoose;

if (!cached) {
    cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        if (process.env.NODE_ENV === 'production') {
            // In production build phase, this might be triggered by Next.js evaluation.
            // We return null instead of throwing or logging error that stops build.
            return null;
        }
        console.warn('Please define the MONGODB_URI environment variable inside .env.local');
        return null;
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        });
    }
    cached.conn = await cached.promise;
    return cached.conn;
}

// --- SCHEMAS ---

// User Schema
const UserSchema = new mongoose.Schema({
    walletAddress: { type: String, unique: true, index: true, sparse: true }, // Made sparse for email-only users
    email: { type: String, unique: true, index: true, sparse: true }, // New: Email auth
    passwordHash: { type: String, select: false }, // New: Password auth (hidden by default)
    firstName: { type: String },
    lastName: { type: String },
    onboardingCompleted: { type: Boolean, default: false },
    credits: { type: Number, default: 20 }, // Updated default to 20
    plan: { type: String, default: 'starter' }, // 'starter', 'pro', 'enterprise'
    processedPayments: { type: [String], default: [] }, // Track Stripe Payment Intent IDs
    transactions: {
        type: [{
            type: { type: String, enum: ['spend', 'recharge'], required: true },
            amount: { type: Number, required: true },
            description: { type: String },
            date: { type: Date, default: Date.now },
            metadata: { type: mongoose.Schema.Types.Mixed }
        }],
        default: []
    },
    createdAt: { type: Date, default: Date.now }
});

// Task Schema (formerly Microsite)
const TaskSchema = new mongoose.Schema({
    userId: { type: String, index: true }, // New: Link to User ID
    ownerAddress: { type: String, index: true }, // Keep optional/required based on legacy
    propertyAddress: { type: String },
    agentType: { type: String, default: 'property' },
    projectId: { type: String, index: true },
    status: { type: String, default: 'draft' },
    micrositeUrl: { type: String },
    // Store simple JSON data blob for flexibility
    data: { type: mongoose.Schema.Types.Mixed },
    rawText: { type: String },
    payment: { type: mongoose.Schema.Types.Mixed },
    createdAt: { type: Date, default: Date.now }
}, { strict: false });

const ProjectSchema = new mongoose.Schema({
    ownerAddress: { type: String, required: true },
    name: { type: String, required: true },
    address: { type: String, required: false },
    createdAt: { type: Date, default: Date.now },
});

// Prevent overwrite on hot reload
if (process.env.NODE_ENV === 'development') {
    if (mongoose.models.User) delete mongoose.models.User;
    if (mongoose.models.Task) delete mongoose.models.Task;
    if (mongoose.models.Project) delete mongoose.models.Project;
}

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Task = mongoose.models.Task || mongoose.model('Task', TaskSchema);
export const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema);

export default dbConnect;
