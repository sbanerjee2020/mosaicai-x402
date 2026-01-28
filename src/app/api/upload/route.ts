import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';
import { extractDataFromDocument, FileData } from "@/lib/extractor";
import { AgentType, DARRecord } from "@/types/property";
import { saveRecord, updateRecord, updateUserCredits, getUser, getRecord } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { calculatePrice } from "@/lib/pricing";

// --- Background Processor ---
export async function processInBackground(
    taskId: string,
    files: FileData[],
    agentType: AgentType,
    projectId: string | null,
    paymentToken?: string,
    ownerAddress?: string,
    userId?: string, // Added userId
    uploadedImageUrls: string[] = [],
    price: string = "1.00",
    originalFileUrls: string[] = [] // New Argument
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

        // --- FIX: Restore Source File URLs ---
        console.log(`[ASYNC] Restoring original files for ${taskId}:`, originalFileUrls);
        if (originalFileUrls.length > 0) {
            if (agentType === 'lease') {
                if (!darRecord.leaseData) darRecord.leaseData = {} as any;
                // @ts-ignore
                darRecord.leaseData.originalFiles = originalFileUrls;
            } else if (agentType === 'podcast') {
                if (!darRecord.podcastData) darRecord.podcastData = {} as any;
                // @ts-ignore
                darRecord.podcastData.originalFiles = originalFileUrls;
            } else {
                // Property / Marketing
                darRecord.data.originalFiles = originalFileUrls;
            }
        }
        // ----------------------------------------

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

        if (userId) {
            darRecord.userId = userId;
        }

        // Final Save - Status: complete
        // We use saveRecord (upsert) to overwrite the placeholder
        darRecord.status = 'complete';

        // 6. If Podcast, trigger Audio Generation in background too
        if (agentType === 'podcast' && darRecord.podcastData?.script) {
            console.log(`[ASYNC] Generating Audio for Podcast: ${taskId}`);
            try {
                const { generatePodcastAudio } = await import("@/lib/tts");
                const { uploadFileToGCS } = await import("@/lib/storage");

                const audioBuffer = await generatePodcastAudio(darRecord.podcastData.script);
                const filename = `podcast-${taskId}.wav`;

                // Upload to GCS using ownerAddress as folder
                const audioUrl = await uploadFileToGCS(audioBuffer, filename, "audio/wav", ownerAddress);

                darRecord.podcastData.audioUrl = audioUrl;
                console.log(`[ASYNC] GCS Audio Ready for Podcast: ${taskId} -> ${audioUrl}`);
            } catch (audioErr) {
                console.error(`[ASYNC] Audio Generation Failed for ${taskId}:`, audioErr);
            }
        }

        console.log(`[ASYNC] Saving COMPLETED record for Task: ${taskId}`);
        await saveRecord(darRecord);

    } catch (error: any) {
        console.error(`[ASYNC] Task ${taskId} FAILED:`, error);
        // Robust update to failed status without wiping previous data
        try {
            const { getRecord, saveRecord } = await import("@/lib/db");
            const existing = await getRecord(taskId);
            if (existing) {
                existing.status = 'failed';
                (existing.data as any).error = error.message;
                await saveRecord(existing);
                console.log(`[ASYNC] Updated status to FAILED for ${taskId}`);
            }
        } catch (e) {
            console.error(`[ASYNC] Critical error updating failure status for ${taskId}:`, e);
        }
    }
}


export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const allFiles = formData.getAll("file") as File[];
        const agentType = (formData.get("agentType") as AgentType) || "property";
        const projectId = formData.get("projectId") as string | null;

        // --- 1. Initialize Context & Variables ---
        const fileDataArray: FileData[] = [];
        const savedImageUrls: string[] = [];
        const gcsFilePaths: string[] = [];

        let walletAddress = req.headers.get("x-wallet-address") || undefined;
        const merchantWallet = process.env.NEXT_PUBLIC_CRE_MERCHANT_ADDRESS || process.env.NEXT_PUBLIC_RECEIVER_WALLET;

        // Resolve User from Session
        const sessionUser = await getCurrentUser();
        const userId = sessionUser?.userId as string | undefined;

        if (sessionUser && !walletAddress) {
            walletAddress = sessionUser.walletAddress as string | undefined;
        }

        // Initial Price Calculation (Default)
        const contentLength = parseInt(req.headers.get("content-length") || "0", 10);
        let price = calculatePrice(contentLength || 1024 * 1024, agentType);

        // --- 2. Handle File Input (New or Resumed) ---
        if (allFiles.length === 0) {
            // Check if we are resuming an existing task with pre-uploaded files
            const taskId = formData.get("taskId") as string | null;
            if (taskId) {
                console.log(`[UPLOAD] Attempting to resume task ${taskId} without new files...`);
                // Import getRecord dynamically or ensure it's imported
                const { getRecord } = await import("@/lib/db");
                const existing = await getRecord(taskId);

                if (existing && (existing.data?.originalFiles?.length ?? 0) > 0) {
                    console.log(`[UPLOAD] Found existing files for ${taskId}:`, existing.data.originalFiles);

                    // restore price if available
                    if (existing.quotedPrice) price = existing.quotedPrice;

                    // Fetch content from URLs
                    for (const url of (existing.data.originalFiles || [])) {
                        try {
                            const fetchRes = await fetch(url);
                            if (!fetchRes.ok) throw new Error(`Failed to fetch ${url}`);
                            const buffer = Buffer.from(await fetchRes.arrayBuffer());
                            const mimeType = fetchRes.headers.get("content-type") || "application/pdf";
                            const name = url.split("/").pop() || "resumed_file";

                            fileDataArray.push({ name, type: mimeType, buffer });
                            gcsFilePaths.push(url); // Keep existing URL
                            if (mimeType.startsWith("image/")) savedImageUrls.push(url);
                        } catch (e) {
                            console.error(`[UPLOAD] Failed to download existing file ${url}`, e);
                        }
                    }
                }
            }

            if (fileDataArray.length === 0) {
                return NextResponse.json({ error: "No files provided and no existing files found" }, { status: 400 });
            }
        } else {
            // Standard Upload Flow
            const { uploadFileToGCS } = await import("@/lib/storage");

            for (const file of allFiles) {
                const buffer = Buffer.from(await file.arrayBuffer());
                const mimeType = file.type || "application/octet-stream";

                fileDataArray.push({ name: file.name, type: mimeType, buffer });

                const filename = `${crypto.randomUUID()}-${file.name}`;
                try {
                    console.log(`[UPLOAD] Processing file ${file.name}...`);
                    const publicUrl = await uploadFileToGCS(buffer, filename, mimeType, walletAddress || undefined);
                    console.log(`[UPLOAD] File saved to: ${publicUrl}`);
                    gcsFilePaths.push(publicUrl);
                    if (mimeType.startsWith("image/")) savedImageUrls.push(publicUrl);
                } catch (e) { console.error("[UPLOAD] GCS failed, using local fallback path if returned.", e); }
            }
        }

        if (gcsFilePaths.length === 0) {
            throw new Error("Failed to persist any files to storage");
        }

        // 4. Create Task Placeholder (or reuse existing)
        const incomingTaskId = formData.get("taskId") as string | null;
        const taskId = incomingTaskId || crypto.randomUUID();

        console.log(`[UPLOAD] Ready to save Task ${taskId}. File Paths: ${JSON.stringify(gcsFilePaths)}`);

        const coreData = {
            originalFiles: gcsFilePaths,
            imageUrls: savedImageUrls,
            price // Track intended price
        };

        const initialRecord: any = {
            id: taskId,
            agentType,
            projectId,
            ownerAddress: walletAddress,
            userId: userId,
            status: 'processing',
            data: coreData, // Always populate base data for initial ref
            leaseData: agentType === 'lease' ? coreData : undefined,
            podcastData: agentType === 'podcast' ? coreData : undefined,
            createdAt: new Date().toISOString(),
            quotedPrice: price.toString()  // Save intended price for Resume flow
        };

        // 5. Check Payment
        const authHeader = req.headers.get("Authorization");
        const isPaid = (authHeader?.startsWith("x402 0x") && authHeader.length > 10) ||
            (authHeader?.startsWith("x402 pi_") && authHeader.length > 10) ||
            (authHeader === "x402 FREE_TRIAL");

        // 6. Credit Check / Paid Flow
        if (!isPaid) {
            // ALWAYS return 402 to trigger client-side Credit Confirmation Modal
            // We do NOT deduct credits automatically here anymore.

            initialRecord.status = 'pending_payment';
            await saveRecord(initialRecord);

            return new NextResponse(JSON.stringify({
                error: "Payment Required",
                taskId: initialRecord.id
            }), {
                status: 402,
                headers: {
                    "WWW-Authenticate": `x402 realm="AgenticService", price="${price}", currency="Credits", wallet="${merchantWallet}"`,
                    "Content-Type": "application/json",
                },
            });
        }

        // 6. Paid Flow - Proceed
        await saveRecord(initialRecord);
        const finalTaskId = initialRecord.id;

        processInBackground(
            finalTaskId,
            fileDataArray,
            agentType,
            projectId,
            authHeader || undefined, // paymentToken
            walletAddress,           // ownerAddress
            userId,                  // userId
            savedImageUrls,          // uploadedImageUrls
            price.toString(),        // price
            gcsFilePaths             // originalFileUrls
        );

        return NextResponse.json({
            success: true,
            id: finalTaskId,
            status: 'processing',
            micrositeUrl: agentType === 'lease' ? `/lease/${finalTaskId}` : (agentType === 'podcast' ? `/podcast/${finalTaskId}` : `/site/${finalTaskId}`)
        });

    } catch (error: any) {
        console.error("UPLOAD API ERROR:", error);
        return NextResponse.json({ error: "Processing failed", details: error.message }, { status: 500 });
    }
}
