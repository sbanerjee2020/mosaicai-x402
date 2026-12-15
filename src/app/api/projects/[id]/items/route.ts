import { NextRequest, NextResponse } from "next/server";
import { getProjectItems, getProject } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const sessionUser = await getCurrentUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id: projectId } = await params;
        if (!projectId) {
            return NextResponse.json({ error: "Project ID required" }, { status: 400 });
        }

        // Only the project owner (by linked wallet) or a superadmin may list its items
        const project = await getProject(projectId);
        if (!project) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }
        const isOwner = !!sessionUser.walletAddress && project.ownerAddress?.toLowerCase() === String(sessionUser.walletAddress ?? "").toLowerCase();
        if (sessionUser.role !== 'superadmin' && !isOwner) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const items = await getProjectItems(projectId);

        // Separate by type for convenience? Or let frontend do it.
        // Let's return flat list.
        return NextResponse.json({ items });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
