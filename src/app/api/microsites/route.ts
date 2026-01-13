
import { NextRequest, NextResponse } from "next/server";
import { getRecords } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const walletAddress = req.headers.get("x-wallet-address");
    if (!walletAddress) {
        return NextResponse.json([]);
    }
    const records = await getRecords(walletAddress);
    return NextResponse.json(records);
}
