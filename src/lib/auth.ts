import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

// JWT signing key. No fallback: a missing JWT_SECRET must fail loudly instead of
// silently signing sessions with a value that is public in the source code.
function getKey(): Uint8Array {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not set');
    }
    return new TextEncoder().encode(secret);
}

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
        .sign(getKey());
}

export async function verifySessionToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, getKey());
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

// Admin access: this app has no admin role, so admins are the session emails listed in
// ADMIN_EMAILS (comma-separated). If ADMIN_EMAILS is unset, nobody is an admin.
export async function getAdminUser(): Promise<any | null> {
    const user: any = await getCurrentUser();
    const email = typeof user?.email === 'string' ? user.email.toLowerCase() : null;
    if (!email) return null;
    const admins = (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map(e => e.trim().toLowerCase())
        .filter(Boolean);
    return admins.includes(email) ? user : null;
}
