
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
        // 2. Verify Old Password (only if user has one)
        if (user.password) {
            if (!currentPassword) {
                return NextResponse.json({ error: 'Current password required' }, { status: 400 });
            }
            const isValid = await verifyPassword(currentPassword, user.password);
            if (!isValid) {
                return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 });
            }
        }
        // If no password set, we allow setting it directly (Set Password flow)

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
