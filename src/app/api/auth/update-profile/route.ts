
import { NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { getUser, updateUser, deleteUser, UserRecord } from '@/lib/db';
import { verifyWalletSignature } from '@/lib/walletNonce';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { firstName, lastName, email, walletAddress, walletNonce, walletSignature } = body;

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

        // A session is required. A wallet address in the body is not proof of ownership;
        // wallet users get a session from the signed /api/auth/wallet-login flow.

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
                // COLLISION DETECTED: Merge Strategy
                // Current user (wallet-only) is trying to claim an email that already exists.

                // 1. Check if existing user already has a DIFFERENT wallet
                if (existing.walletAddress && existing.walletAddress.toLowerCase() !== walletAddress?.toLowerCase()) {
                    return NextResponse.json({ error: 'Email is already linked to a different wallet.' }, { status: 409 });
                }

                // 2. Perform Merge: Transfer data from Current (User) -> Existing (Target)
                const targetUpdates: Partial<UserRecord> = {};

                // Merge Credits
                targetUpdates.credits = (existing.credits || 0) + (user.credits || 0);

                // Merge Transactions
                if (user.transactions && user.transactions.length > 0) {
                    targetUpdates.transactions = [...(existing.transactions || []), ...user.transactions];
                }

                // Merge Processed Payments
                if (user.processedPayments && user.processedPayments.length > 0) {
                    targetUpdates.processedPayments = [...(existing.processedPayments || []), ...user.processedPayments];
                }

                // Link the Wallet
                targetUpdates.walletAddress = walletAddress.toLowerCase();

                // Ensure onboarding is marked complete if we have names
                if ((existing.firstName || firstName) && (existing.lastName || lastName)) {
                    targetUpdates.onboardingCompleted = true;
                }
                if (firstName) targetUpdates.firstName = firstName;
                if (lastName) targetUpdates.lastName = lastName;

                // 3. Update the Target User
                const mergedUser = await updateUser(existing._id || existing.email!, targetUpdates); // Use ID or Email

                if (!mergedUser) {
                    return NextResponse.json({ error: 'Merge failed during update.' }, { status: 500 });
                }

                // 4. Delete the Source (Temporary Wallet) User
                // Use the identifier we found originally for the current user
                if (identifier) {
                    await deleteUser(identifier);
                }

                // 5. Create NEW Session for the Merged User
                const { createSessionToken } = await import('@/lib/auth');
                const tokenPayload = {
                    userId: mergedUser._id,
                    email: mergedUser.email,
                    walletAddress: mergedUser.walletAddress
                };
                const newToken = await createSessionToken(tokenPayload);

                // 6. Return Response with New Cookie
                const response = NextResponse.json({
                    user: {
                        id: mergedUser._id,
                        email: mergedUser.email,
                        firstName: mergedUser.firstName,
                        lastName: mergedUser.lastName,
                        credits: mergedUser.credits,
                        walletAddress: mergedUser.walletAddress,
                        hasPassword: !!mergedUser.password
                    },
                    merged: true
                });

                response.cookies.set('session_token', newToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'lax',
                    path: '/',
                    maxAge: 60 * 60 * 24 * 7 // 7 days
                });

                return response;

            } else {
                // Email is free, proceed with normal update
                updates.email = email;
            }
        }

        // Handle Wallet Linking
        if (walletAddress && walletAddress.toLowerCase() !== user.walletAddress?.toLowerCase()) {
            // Linking (and merging) a different wallet requires proof of ownership of that wallet:
            // a signature over a challenge from /api/auth/wallet-nonce.
            if (!(await verifyWalletSignature(walletAddress, walletNonce, walletSignature))) {
                return NextResponse.json({ error: 'Linking a wallet requires a valid wallet signature' }, { status: 403 });
            }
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
                hasPassword: !!updatedUser.password
            }
        });

    } catch (error) {
        console.error('Update Profile error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
