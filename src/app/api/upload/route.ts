import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';
import { extractDataFromDocument, FileData } from "@/lib/extractor";
import { AgentType, DARRecord } from "@/types/property";
import { saveRecord, updateRecord } from "@/lib/db";
import { calculatePrice } from "@/lib/pricing";
import { generatePodcastAudio } from "@/lib/tts";
import fs from 'fs';
import path from 'path';

// --- Background Processor ---
async function processInBackground(
    taskId: string,
    files: FileData[],
    agentType: AgentType,
    projectId: string | null,
    paymentToken?: string,
    ownerAddress?: string,
    uploadedImageUrls: string[] = [],
    price: string = "1.00"
) {
    console.log(`[ASYNC] Starting processing for Task: ${taskId}`);
    try {
        const darRecord = await extractDataFromDocument(files, agentType);
        darRecord.id = taskId; // Use our pre-generated ID

        if (projectId) {
            darRecord.projectId = projectId;
        }

        // Restore image URLs from initial upload
        darRecord.data.images = uploadedImageUrls;
        if (uploadedImageUrls.length > 0) {
            darRecord.data.imageUrl = uploadedImageUrls[0];
        } else if (darRecord.data.address && darRecord.agentType !== 'lease') {
            // Fallback: Search online for images (Only for Property Agent)
            // ... (Keeping this logic if needed, but simplified for async)
        }

        // Add Payment Info (if any)
        if (paymentToken) {
            const isTrial = paymentToken === "x402 FREE_TRIAL";
            darRecord.payment = {
                txHash: paymentToken.replace("x402 ", ""),
                amount: isTrial ? "0.00" : price,
                token: "ETH",
                timestamp: new Date().toISOString()
            };
        }

        if (ownerAddress) {
            darRecord.ownerAddress = ownerAddress;
        }

        // Final Save - Status: complete
        // We use saveRecord (upsert) to overwrite the placeholder
        darRecord.status = 'complete';

        // 6. If Podcast, trigger Audio Generation in background too
        if (agentType === 'podcast' && darRecord.podcastData?.script) {
            console.log(`[ASYNC] Generating Audio for Podcast: ${taskId}`);
            try {
                const audioBuffer = await generatePodcastAudio(darRecord.podcastData.script);
                const filename = `podcast-${taskId}.wav`;
                const audioDir = path.join(process.cwd(), 'public', 'audio');

                if (!fs.existsSync(audioDir)) {
                    fs.mkdirSync(audioDir, { recursive: true });
                }

                const filePath = path.join(audioDir, filename);
                fs.writeFileSync(filePath, audioBuffer);

                darRecord.podcastData.audioUrl = `/audio/${filename}`;
                console.log(`[ASYNC] Audio Ready for Podcast: ${taskId} -> ${darRecord.podcastData.audioUrl}`);
            } catch (audioErr) {
                console.error(`[ASYNC] Audio Generation Failed for ${taskId}:`, audioErr);
                // We still save the record even if audio fails, it just won't have audioUrl
            }
        }

        console.log(`[ASYNC] Saving COMPLETED record for Task: ${taskId}`);
        await saveRecord(darRecord);

    } catch (error: any) {
        console.error(`[ASYNC] Task ${taskId} FAILED:`, error);
        // Update status to failed
        const failRecord: any = {
            id: taskId,
            agentType,
            ownerAddress,
            status: 'failed',
            data: { error: error.message },
            createdAt: new Date().toISOString()
        };
        await saveRecord(failRecord);
    }
}


export async function POST(req: NextRequest) {
    // 1. Calculate Price based on Content-Length (Total)
    const contentLength = parseInt(req.headers.get("content-length") || "0", 10);
    const price = calculatePrice(contentLength || 1024 * 1024);

    // 2. Check x402 Payment
    const authHeader = req.headers.get("Authorization");
    const walletAddress = req.headers.get("x-wallet-address") || undefined;

    // Allow standard x402 payment OR special "FREE_TRIAL" token
    const isPaid = (authHeader?.startsWith("x402 0x") && authHeader.length > 10) ||
        (authHeader === "x402 FREE_TRIAL");

    const merchantWallet = process.env.NEXT_PUBLIC_CRE_MERCHANT_ADDRESS || process.env.NEXT_PUBLIC_RECEIVER_WALLET;

    if (!isPaid) {
        return new NextResponse(JSON.stringify({ error: "Payment Required" }), {
            status: 402,
            headers: {
                "WWW-Authenticate": `x402 realm="AgenticService", price="${price}", currency="Credits", wallet="${merchantWallet}"`,
                "Content-Type": "application/json",
            },
        });
    }

    // 3. Process Upload (Multiple Files)
    try {
        const formData = await req.formData();
        const allFiles = formData.getAll("file") as File[];

        if (allFiles.length === 0) {
            return NextResponse.json({ error: "No files provided" }, { status: 400 });
        }

        const agentType = (formData.get("agentType") as AgentType) || "property";
        const projectId = formData.get("projectId") as string | null;

        // 3a. Pre-process files into memory (Buffer) for async handoff
        const fileDataArray: FileData[] = [];
        const savedImageUrls: string[] = [];

        // Lazy import storage
        const { uploadFileToGCS } = await import("@/lib/storage");

        for (const file of allFiles) {
            const buffer = Buffer.from(await file.arrayBuffer());
            const mimeType = file.type || "application/octet-stream";

            // Keep strictly strictly consistent FileData
            fileDataArray.push({
                name: file.name,
                type: mimeType,
                buffer: buffer
            });

            // Also Upload Images Sync (so we have URLs ready)
            if (mimeType.startsWith("image/")) {
                const extension = mimeType.split("/")[1] || "bin";
                const filename = `${crypto.randomUUID()}.${extension}`;
                try {
                    const publicUrl = await uploadFileToGCS(buffer, filename, mimeType);
                    savedImageUrls.push(publicUrl);
                } catch (e) { console.error("GCS Upload failed", e); }
            }
        }

        // 4. Create Placeholder Task Record
        const taskId = crypto.randomUUID(); // Pre-generate ID

        const initialRecord: any = {
            id: taskId,
            agentType,
            projectId,
            ownerAddress: walletAddress,
            status: 'processing', // Vital status
            data: {},
            createdAt: new Date().toISOString()
        };

        // Save immediately as "Processing"
        // Save immediately as "Processing"
        console.log(`[UPLOAD] Creating Processing Task: ${taskId}`);
        await saveRecord(initialRecord);

        // FIX: saveRecord mutates initialRecord.id to the Mongo _id (if strictly using Mongo).
        // We must establish this common ID for the background worker to update the SAME record.
        const finalTaskId = initialRecord.id;

        // 5. Spawn Background Worker (Fire and Forget)
        // We do NOT await this.
        processInBackground(
            finalTaskId,
            fileDataArray,
            agentType,
            projectId,
            authHeader || undefined,
            walletAddress,
            savedImageUrls,
            price.toString()
        );

        // 6. Return Async Response
        const responseData = {
            success: true,
            id: finalTaskId,
            status: 'processing',
            message: "Task started successfully. Check dashboard for updates.",
            micrositeUrl: agentType === 'lease'
                ? `/lease/${finalTaskId}`
                : agentType === 'podcast'
                    ? `/podcast/${finalTaskId}`
                    : `/site/${finalTaskId}`
        };
        console.log(`[UPLOAD] Returning ASYNC response:`, responseData);

        return NextResponse.json(responseData);

    } catch (error: any) {
        console.error("UPLOAD API ERROR:", error);
        return NextResponse.json({
            error: "Processing failed",
            details: error.message
        }, { status: 500 });
    }
}
