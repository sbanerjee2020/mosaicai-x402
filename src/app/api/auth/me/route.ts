import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUser } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    try {
        // 1. Check for Session Cookie
        // 1. Check for Session Cookie
        const sessionUser = await getCurrentUser();

        if (sessionUser && (sessionUser.email || sessionUser.userId)) {
            // Fetch fresh user data from DB (or FS)
            // Prioritize userId if available, else email
            const identifier = (sessionUser.userId as string) || (sessionUser.email as string);
            const dbUser = await getUser(identifier);

            if (dbUser) {
                // Return user data (EXCLUDE password)
                const { password, ...safeUser } = dbUser;

                console.log("[API/Me] Returning user:", {
                    email: safeUser.email,
                    id: safeUser._id,
                    onboardingCompleted: safeUser.onboardingCompleted
                });

                return NextResponse.json({
                    user: {
                        id: safeUser._id,
                        email: safeUser.email,
                        firstName: safeUser.firstName,
                        lastName: safeUser.lastName,
                        credits: safeUser.credits,
                        walletAddress: safeUser.walletAddress,
                        onboardingCompleted: safeUser.onboardingCompleted,
                        hasPassword: !!dbUser.password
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
