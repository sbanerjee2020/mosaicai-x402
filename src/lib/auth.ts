import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

const SECRET_KEY = process.env.JWT_SECRET || 'fallback-secret-key-change-me';
const key = new TextEncoder().encode(SECRET_KEY);

export async function hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(key);
}

export async function verifySessionToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, key);
        return payload;
    } catch (e) {
        return null;
    }
}

import { cookies } from 'next/headers';

export async function getCurrentUser() {
    try {
        const cookieStore = await cookies();
        const tokenToken = cookieStore.get('session_token');
        const token = tokenToken?.value;

        // console.log("[AuthDebug] Checking session token:", { found: !!token, value: token ? token.substring(0, 10) + '...' : 'none' });

        if (!token) return null;

        const payload = await verifySessionToken(token);
        if (!payload) {
            console.error("[AuthDebug] Token verification failed for:", token.substring(0, 10) + '...');
        }
        return payload;
    } catch (e) {
        console.error("[AuthDebug] getCurrentUser Error:", e);
        return null;
    }
}
