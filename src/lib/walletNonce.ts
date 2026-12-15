import crypto from 'crypto';
import mongoose from 'mongoose';
import { verifyMessage } from 'ethers';
import dbConnect from '@/lib/mongodb';

// Single-use, short-lived challenges for wallet login (EIP-191 personal_sign).
// Stored in MongoDB (collection "walletnonces", TTL index cleans up expired docs).
// Falls back to an in-memory map only when MongoDB is not configured (local dev).

const NONCE_TTL_MS = 5 * 60 * 1000;

const WalletNonceSchema = new mongoose.Schema({
    nonce: { type: String, required: true, unique: true },
    walletAddress: { type: String, required: true },
    message: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
});

const WalletNonce = mongoose.models.WalletNonce || mongoose.model('WalletNonce', WalletNonceSchema);

const memoryStore = new Map<string, { walletAddress: string; message: string; expiresAt: number }>();

export function isWalletAddress(value: unknown): value is string {
    return typeof value === 'string' && /^0x[0-9a-fA-F]{40}$/.test(value);
}

export async function issueWalletNonce(walletAddress: string, domain: string): Promise<{ nonce: string; message: string }> {
    const address = walletAddress.toLowerCase();
    const nonce = crypto.randomBytes(16).toString('hex');
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + NONCE_TTL_MS);
    const message = [
        `${domain} wants you to sign in with your Ethereum account:`,
        address,
        '',
        'Sign in to Mosaic AI. This request will not trigger a blockchain transaction or cost any gas.',
        '',
        `Nonce: ${nonce}`,
        `Issued At: ${issuedAt.toISOString()}`,
        `Expiration Time: ${expiresAt.toISOString()}`,
    ].join('\n');

    const conn = await dbConnect();
    if (conn) {
        await WalletNonce.create({ nonce, walletAddress: address, message, expiresAt });
    } else {
        for (const [k, v] of memoryStore) if (v.expiresAt < Date.now()) memoryStore.delete(k);
        memoryStore.set(nonce, { walletAddress: address, message, expiresAt: expiresAt.getTime() });
    }
    return { nonce, message };
}

// Consumes the nonce (single use) and checks that `signature` over the issued
// message recovers to `walletAddress`. Returns true only if all checks pass.
export async function verifyWalletSignature(walletAddress: string, nonce: unknown, signature: unknown): Promise<boolean> {
    if (typeof nonce !== 'string' || typeof signature !== 'string') return false;
    const address = walletAddress.toLowerCase();

    let record: { walletAddress: string; message: string; expiresAt: number } | null = null;
    const conn = await dbConnect();
    if (conn) {
        const doc: any = await WalletNonce.findOneAndDelete({ nonce, walletAddress: address }).lean();
        if (doc) record = { walletAddress: doc.walletAddress, message: doc.message, expiresAt: new Date(doc.expiresAt).getTime() };
    } else {
        const entry = memoryStore.get(nonce);
        memoryStore.delete(nonce);
        if (entry && entry.walletAddress === address) record = entry;
    }

    if (!record || record.expiresAt < Date.now()) return false;

    try {
        return verifyMessage(record.message, signature).toLowerCase() === address;
    } catch {
        return false;
    }
}
