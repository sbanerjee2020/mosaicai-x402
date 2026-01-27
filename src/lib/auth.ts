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

export async function getCurrentUser(req: Request) {
    try {
        const cookieHeader = req.headers.get('cookie');
        if (!cookieHeader) return null;

        // Parse cookies manually or use a library if available. 
        // Next.js Request object has cookies() ? 
        // Using standard Request:
        const cookies = Object.fromEntries(cookieHeader.split('; ').map(c => {
            const [key, ...v] = c.split('=');
            return [key, v.join('=')];
        }));
        const token = cookies['session_token'];

        if (!token) return null;

        return await verifySessionToken(token);
    } catch (e) {
        return null;
    }
}
