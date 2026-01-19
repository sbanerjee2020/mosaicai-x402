
import { NextRequest, NextResponse } from "next/server";
import { getRecords } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const walletAddress = req.headers.get("x-wallet-address");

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
