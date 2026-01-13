
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    // Warn in dev, throw in prod ideally. But for now we just log.
    console.warn('Please define the MONGODB_URI environment variable inside .env.local');
}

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
    if (!MONGODB_URI) return null;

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
    walletAddress: { type: String, required: true, unique: true, index: true },
    credits: { type: Number, default: 2 },
    plan: { type: String, default: 'starter' }, // 'starter', 'pro', 'enterprise'
    createdAt: { type: Date, default: Date.now }
});

// Microsite Schema
const MicrositeSchema = new mongoose.Schema({
    ownerAddress: { type: String, required: true, index: true },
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
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Microsite = mongoose.models.Microsite || mongoose.model('Microsite', MicrositeSchema);
export const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema);

export default dbConnect;
