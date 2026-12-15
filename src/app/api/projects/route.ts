import { NextRequest, NextResponse } from "next/server";
import { getProjects, createProject } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
    try {
        const sessionUser = await getCurrentUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const ownerAddress = searchParams.get("ownerAddress");

        if (!ownerAddress) {
            return NextResponse.json({ error: "Owner address required" }, { status: 400 });
        }

        // Only the session user's own projects (superadmin may query any owner)
        if (sessionUser.role !== 'superadmin' && ownerAddress.toLowerCase() !== String(sessionUser.walletAddress ?? "").toLowerCase()) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const projects = await getProjects(ownerAddress);
        return NextResponse.json({ projects });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const sessionUser = await getCurrentUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { ownerAddress, name, address } = await req.json();

        if (!ownerAddress || !name) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        if (sessionUser.role !== 'superadmin' && ownerAddress.toLowerCase() !== String(sessionUser.walletAddress ?? "").toLowerCase()) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const project = await createProject({ ownerAddress, name, address });
        return NextResponse.json({ project });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
