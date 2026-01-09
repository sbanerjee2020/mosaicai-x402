import { NextRequest, NextResponse } from "next/server";
import { getRecord } from "@/lib/db";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const record = await getRecord(id);

    if (!record) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(record);
}
