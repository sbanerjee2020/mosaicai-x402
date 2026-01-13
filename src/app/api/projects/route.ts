import { NextRequest, NextResponse } from "next/server";
import { getProjects, createProject } from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const ownerAddress = searchParams.get("ownerAddress");

        if (!ownerAddress) {
            return NextResponse.json({ error: "Owner address required" }, { status: 400 });
        }

        const projects = await getProjects(ownerAddress);
        return NextResponse.json({ projects });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const { ownerAddress, name, address } = await req.json();

        if (!ownerAddress || !name) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const project = await createProject({ ownerAddress, name, address });
        return NextResponse.json({ project });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
