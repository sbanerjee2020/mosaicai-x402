
import { NextResponse } from 'next/server';
import { createSessionToken } from '@/lib/auth';
import { getUser } from '@/lib/db';
import { cookies } from 'next/headers';
import { isWalletAddress, verifyWalletSignature } from '@/lib/walletNonce';

export async function POST(req: Request) {
    try {
        const { walletAddress, nonce, signature } = await req.json();

        if (!isWalletAddress(walletAddress)) {
            return NextResponse.json({ error: 'Wallet address required' }, { status: 400 });
        }

        // Proof of wallet ownership: signature over the single-use challenge from /api/auth/wallet-nonce
        if (!(await verifyWalletSignature(walletAddress, nonce, signature))) {
            return NextResponse.json({ error: 'Invalid or expired wallet signature' }, { status: 401 });
        }

        // 1. Get or Create User via unified getUser (handles creation for wallets)
        const user = await getUser(walletAddress);

        if (!user) {
            return NextResponse.json({ error: 'Failed to find or create user' }, { status: 500 });
        }

        // 2. Create Session
        const token = await createSessionToken({
            userId: user._id,
            walletAddress: user.walletAddress, // Store wallet explicitly in session
            role: 'user'
        });

        // 3. Set Cookie
        const cookieStore = await cookies();
        cookieStore.set('session_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 7 days
        });

        return NextResponse.json({
            success: true,
            user: {
                id: user._id,
                walletAddress: user.walletAddress,
                credits: user.credits,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                onboardingCompleted: user.onboardingCompleted,
                hasPassword: !!user.password
            }
        });

    } catch (error) {
        console.error("Wallet Login Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
