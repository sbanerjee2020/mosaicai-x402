import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUser } from '@/lib/db';

export async function GET(req: NextRequest) {
    try {
        // 1. Check for Session Cookie
        const sessionUser = await getCurrentUser(req);

        if (sessionUser && sessionUser.email) {
            // Fetch fresh user data from DB (or FS)
            const dbUser = await getUser(sessionUser.email as string);

            if (dbUser) {
                // Return user data (EXCLUDE password)
                const { password, ...safeUser } = dbUser;
                return NextResponse.json({
                    user: {
                        id: safeUser._id,
                        email: safeUser.email,
                        firstName: safeUser.firstName,
                        lastName: safeUser.lastName,
                        credits: safeUser.credits,
                        walletAddress: safeUser.walletAddress,
                        onboardingCompleted: safeUser.onboardingCompleted
                    },
                    authenticated: true
                });
            }
        }

        return NextResponse.json({ authenticated: false }, { status: 401 });

    } catch (error) {
        console.error("Session Check Failed", error);
        return NextResponse.json({ error: "Session check failed" }, { status: 500 });
    }
}
