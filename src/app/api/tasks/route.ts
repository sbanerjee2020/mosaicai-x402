
import { NextRequest, NextResponse } from "next/server";
import { getRecords } from "@/lib/db";
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    let walletAddress = req.headers.get("x-wallet-address");

    // Attempt to resolve wallet/user from session if header is missing or just to be safe
    const sessionUser = await getCurrentUser(req);
    if (sessionUser) {
        // If we have a session, fetch the real user to get their linked wallet
        const dbUser = await User.findOne({ email: sessionUser.email });
        if (dbUser && dbUser.walletAddress) {
            walletAddress = dbUser.walletAddress;
        }
    }

    if (id) {
        const { getRecord } = await import("@/lib/db");
        const record = await getRecord(id);
        return NextResponse.json(record);
    }

    if (!walletAddress) {
        return NextResponse.json([]);
    }
    const records = await getRecords(walletAddress);
    return NextResponse.json(records);
}
