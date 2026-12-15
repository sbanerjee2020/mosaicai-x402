
import { NextRequest, NextResponse } from "next/server";
import { getRecord, saveRecord } from "@/lib/db";
import { downloadFileFromGCS } from "@/lib/storage";
import { processInBackground } from "../../upload/route";
import { AgentType } from "@/types/property";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        const sessionUser: any = await getCurrentUser();
        if (!sessionUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { taskId, paymentId } = await req.json();

        if (!taskId) {
            return NextResponse.json({ error: "Task ID required" }, { status: 400 });
        }

        const task = await getRecord(taskId);
        if (!task) {
            return NextResponse.json({ error: "Task not found" }, { status: 404 });
        }

        // Only the task owner may resume it
        const isOwner = (task as any).userId === sessionUser.userId ||
            (!!sessionUser.walletAddress && (task as any).ownerAddress?.toLowerCase() === String(sessionUser.walletAddress).toLowerCase());
        if (!isOwner) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // If already processing or complete, just return
        if (task.status !== "pending_payment") {
            return NextResponse.json({
                success: true,
                message: "Task already resumed or processed",
                status: task.status
            });
        }

        console.log(`[RESUME] Resuming Task: ${taskId} (Payment: ${paymentId})`);

        // 1. Download Files to memory
        const recordData = (task.data as any).originalFiles ? task.data : (task.leaseData || task.podcastData || {});
        const originalFileUrls = (recordData as any).originalFiles || [];
        if (originalFileUrls.length === 0) {
            console.error(`[RESUME] Task ${taskId} has no original files in metadata.`);
            throw new Error("Missing original files in task metadata");
        }

        console.log(`[RESUME] Downloading ${originalFileUrls.length} files for Task: ${taskId}`);
        const fileDataArray = await Promise.all(
            originalFileUrls.map(async (url: string, index: number) => {
                try {
                    console.log(`[RESUME] Downloading file ${index + 1}: ${url}`);
                    const { buffer, mimeType } = await downloadFileFromGCS(url);
                    // Extract original filename from GCS name (it has UUID prefix)
                    const name = url.split("-").slice(1).join("-") || `document-${index + 1}.pdf`;
                    console.log(`[RESUME] Downloaded ${name} (${buffer.length} bytes)`);
                    return { name, type: mimeType, buffer };
                } catch (e) {
                    console.error(`[RESUME] Failed to download file ${url}:`, e);
                    throw e;
                }
            })
        );

        // 2. Update status to processing
        console.log(`[RESUME] Updating task ${taskId} to 'processing'`);
        task.status = "processing";
        if (paymentId) {
            task.payment = {
                txHash: paymentId,
                amount: task.quotedPrice || (task.data as any).price || "0.00",
                token: "STRIPE",
                timestamp: new Date().toISOString()
            };
        }
        await saveRecord(task);

        // 3. Trigger Background Worker
        processInBackground(
            taskId,
            fileDataArray,
            task.agentType as AgentType,
            task.projectId || null,
            paymentId ? `stripe_${paymentId}` : undefined,
            task.ownerAddress,
            (task.data as any).imageUrls || [],
            (task.data as any).price?.toString() || "0.00"
        );

        return NextResponse.json({
            success: true,
            status: 'processing',
            message: "Task resumed successfully"
        });

    } catch (error: any) {
        console.error("RESUME API ERROR:", error);
        return NextResponse.json({ error: "Resume failed", details: error.message }, { status: 500 });
    }
}
