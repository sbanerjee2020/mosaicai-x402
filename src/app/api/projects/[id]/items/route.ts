import { NextRequest, NextResponse } from "next/server";
import { getProjectItems } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: projectId } = await params;
        if (!projectId) {
            return NextResponse.json({ error: "Project ID required" }, { status: 400 });
        }

        const items = await getProjectItems(projectId);

        // Separate by type for convenience? Or let frontend do it.
        // Let's return flat list.
        return NextResponse.json({ items });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
