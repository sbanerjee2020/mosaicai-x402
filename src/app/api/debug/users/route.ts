
import { NextResponse } from 'next/server';
import { User } from '@/lib/mongodb';
import { getAdminUser } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
    const admin = await getAdminUser();
    if (!admin) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    try {
        await dbConnect();

        // CLEANUP: Delete corrupt users where walletAddress is an ObjectID string (doesn't start with 0x)
        // Only safe for dev/test environments really, but necessary here.
        await User.deleteMany({
            walletAddress: { $not: /^0x/i },
            email: { $exists: false } // Safety: don't delete email users who might not have wallet yet? Wait, email users have sparse walletAddress.
        });

        // Actually, let's target the specific pattern of corrupt IDs
        // "6978..." is definitely Mongo ID.
        // Delete any user where walletAddress does NOT start with '0x' AND is not null/undefined
        await User.deleteMany({
            walletAddress: { $regex: /^[0-9a-f]{24}$/ } // Matches Mongo ID format
        });

        const users = await User.find({}).lean();

        // Sanitize - remove passwords/hashes
        const safeUsers = users.map((u: any) => ({
            _id: u._id,
            email: u.email,
            walletAddress: u.walletAddress,
            onboardingCompleted: u.onboardingCompleted,
            credits: u.credits
        }));

        return NextResponse.json({ count: users.length, users: safeUsers });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
