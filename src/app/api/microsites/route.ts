
import { NextResponse } from "next/server";
import { getRecords } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET() {
    const records = await getRecords();
    return NextResponse.json(records.reverse()); // Newest first
}
