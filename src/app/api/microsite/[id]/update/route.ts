
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { updateRecord } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const walletAddress = req.headers.get("x-wallet-address");
    console.log(`[UPDATE_API] Received request for ID: ${id}, Wallet: ${walletAddress}`);

    if (!walletAddress) {
        return NextResponse.json({ error: "Missing wallet address" }, { status: 400 });
    }

    try {
        const body = await req.json();
        const { leaseData, data } = body;

        if (!leaseData && !data) {
            return NextResponse.json({ error: "No update data provided" }, { status: 400 });
        }

        const success = await updateRecord(id, walletAddress, { leaseData, data });

        if (!success) {
            return NextResponse.json({ error: "Failed to update record (not found or unauthorized)" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("UPDATE API ERROR:", error);
        return NextResponse.json({ error: "Update failed", details: error.message }, { status: 500 });
    }
}
