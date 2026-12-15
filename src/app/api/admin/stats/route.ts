
import { NextResponse } from "next/server";
import { getAllUsersStats } from "@/lib/admin";
import { getAdminUser } from "@/lib/auth";

export async function GET() {
    try {
        const admin = await getAdminUser();
        if (!admin) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const stats = await getAllUsersStats();
        return NextResponse.json(stats, {
            headers: {
                'Cache-Control': 'no-store, max-age=0'
            }
        });
    } catch (error: any) {
        console.error("Admin Stats Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
