
import { NextRequest, NextResponse } from "next/server";
import { getRecords } from "@/lib/db";
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    let walletAddress = req.headers.get("x-wallet-address") || undefined;
    const headerUserId = req.headers.get("x-user-id") || undefined;

    // Attempt to resolve wallet/user from session if header is missing or just to be safe
    // Attempt to resolve wallet/user from session if header is missing or just to be safe
    const sessionUser = await getCurrentUser();
    let userId = sessionUser?.userId as string | undefined;

    if (!userId && headerUserId) {
        userId = headerUserId;
    }

    if (sessionUser && sessionUser.userId) {
        // Use unified getUser to support both Mongo and FS
        const { getUser } = await import("@/lib/db");
        // We can skip getUser here if we trust session, but getUser ensures fresh wallet address linking
        const dbUser = await getUser(sessionUser.userId as string);

        if (dbUser && dbUser.walletAddress) {
            walletAddress = dbUser.walletAddress;
        } else if (sessionUser.walletAddress) {
            // Fallback to session payload if available
            walletAddress = sessionUser.walletAddress as string;
        }
    }

    if (id) {
        const { getRecord } = await import("@/lib/db");
        const record = await getRecord(id);
        return NextResponse.json(record);
    }

    if (!walletAddress && !userId) {
        return NextResponse.json([]);
    }
    // Pass both identifiers to cover all bases (legacy wallet-only tasks + new user-bound tasks)
    const records = await getRecords(walletAddress || undefined, userId);
    return NextResponse.json(records);
}
