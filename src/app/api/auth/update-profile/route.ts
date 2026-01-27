
import { NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { getUser, updateUser, deleteUser, UserRecord } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { firstName, lastName, email, walletAddress } = body;

        let user: UserRecord | null = null;
        let identifier: string | undefined;

        // 1. Try Session Cookie
        const cookieStore = await cookies();
        const token = cookieStore.get('session_token')?.value;

        if (token) {
            const payload = await verifySessionToken(token);
            if (payload?.userId) {
                // Use userId as identifier
                identifier = payload.userId as string;
                user = await getUser(identifier);
            }
        }

        // 2. If no session, but walletAddress provided (e.g. initial connection flow)
        if (!user && walletAddress) {
            identifier = walletAddress.toLowerCase();
            user = await getUser(identifier);
        }

        if (!user || !identifier) {
            // Need to create? getUser creates if by wallet.
            // But if we are here, it means getUser returned null? 
            // getUser(wallet) creates a user. So if wallet passed, we should have a user.
            // If neither passed, error.
            return NextResponse.json({ error: 'User not found or unauthorized' }, { status: 401 });
        }

        const updates: Partial<UserRecord> = {};

        // Update fields
        // Allow empty string to clear? Yes, check for undefined.
        if (firstName !== undefined) updates.firstName = firstName;
        if (lastName !== undefined) updates.lastName = lastName;

        // Handle Email
        if (email && email !== user.email) {
            const existing = await getUser(email);
            if (existing) {
                return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
            }
            updates.email = email;
        }

        // Handle Wallet Linking
        if (walletAddress && walletAddress.toLowerCase() !== user.walletAddress?.toLowerCase()) {
            const walletUser = await getUser(walletAddress);

            if (walletUser) {
                // MERGE STRATEGY
                // Using db.ts helpers

                // 1. Transfer Credits
                const newCredits = (user.credits || 0) + (walletUser.credits || 0);
                updates.credits = newCredits;

                // 2. Transfer Transactions
                if (walletUser.transactions && walletUser.transactions.length > 0) {
                    updates.transactions = [...(user.transactions || []), ...walletUser.transactions];
                }

                // 3. Transfer Processed Payments
                if (walletUser.processedPayments && walletUser.processedPayments.length > 0) {
                    updates.processedPayments = [...(user.processedPayments || []), ...walletUser.processedPayments];
                }

                // 5. Delete the old wallet-only user
                // Note: user._id might differ between FS and Mongo. Use wallet address to identify for delete?
                // getUser(walletAddress) returned walletUser.
                await deleteUser(walletAddress.toLowerCase());

                console.log(`Merged wallet user ${walletAddress} into user ${identifier}`);
            }

            updates.walletAddress = walletAddress.toLowerCase();
        }

        // Mark onboarding complete logic
        const finalFirstName = updates.firstName !== undefined ? updates.firstName : user.firstName;
        const finalLastName = updates.lastName !== undefined ? updates.lastName : user.lastName;
        const finalEmail = updates.email !== undefined ? updates.email : user.email;

        if (finalFirstName && finalLastName && finalEmail) {
            updates.onboardingCompleted = true;
        }

        // Perform Update
        // Use ID if available (more stable), else identifier
        const finalIdentifier = user._id || identifier;
        const updatedUser = await updateUser(finalIdentifier, updates);

        if (!updatedUser) {
            return NextResponse.json({ error: 'Update failed' }, { status: 500 });
        }

        return NextResponse.json({
            user: {
                id: updatedUser._id,
                email: updatedUser.email,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                credits: updatedUser.credits,
                walletAddress: updatedUser.walletAddress,
                onboardingCompleted: updatedUser.onboardingCompleted
            }
        });

    } catch (error) {
        console.error('Update Profile error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
