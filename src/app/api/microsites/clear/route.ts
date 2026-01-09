
import { NextResponse } from "next/server";
import { clearRecords } from "@/lib/db";

export async function POST() {
    try {
        await clearRecords();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to clear records:", error);
        return NextResponse.json({ error: "Failed to clear records" }, { status: 500 });
    }
}
