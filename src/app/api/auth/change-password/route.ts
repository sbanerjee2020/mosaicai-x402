
import { NextResponse } from 'next/server';
import { verifySessionToken, verifyPassword, hashPassword } from '@/lib/auth';
import { cookies } from 'next/headers';
import { getUser, updateUser } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { currentPassword, newPassword } = body;

        // 1. Authenticate with Session
        const cookieStore = await cookies();
        const token = cookieStore.get('session_token')?.value;
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = await verifySessionToken(token);
        if (!payload || !payload.userId) {
            return NextResponse.json({ error: 'Invalid Session' }, { status: 401 });
        }

        const userId = payload.userId as string;
        const user = await getUser(userId);

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // 2. Verify Old Password
        if (user.password) {
            const isValid = await verifyPassword(currentPassword, user.password);
            if (!isValid) {
                return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 });
            }
        } else {
            // If user has NO password set (e.g. wallet only initially), maybe allow setting it without old?
            // But this route implies "Change". 
            // If they are logged in via simple session/wallet, they might not have a password.
            // Let's require currentPassword IF one exists. If not, allow setting.
            // BUT, if they are logged in via "session_token", they likely used password or just signed up.
            // If wallet user, they might not have a password. 
            // Safety: If no password exists, allow setting new one without old one check.
        }

        // 3. Hash New Password
        const hashedPassword = await hashPassword(newPassword);

        // 4. Update User
        await updateUser(userId, { password: hashedPassword });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("Change Password Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
