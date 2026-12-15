
import { NextRequest, NextResponse } from "next/server";
import { getUserDetailedStats } from "@/lib/admin";
import { getAdminUser } from "@/lib/auth";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const admin = await getAdminUser();
        if (!admin) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const walletAddress = decodeURIComponent((await params).id);

        if (!walletAddress) {
            return NextResponse.json({ error: "Wallet address required" }, { status: 400 });
        }

        const details = await getUserDetailedStats(walletAddress);

        if (!details) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json(details, {
            headers: {
                'Cache-Control': 'no-store, max-age=0'
            }
        });

    } catch (error: any) {
        console.error("Admin User Details Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
