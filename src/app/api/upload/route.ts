import { NextRequest, NextResponse } from "next/server";
import { extractDataFromDocument } from "@/lib/extractor";
import { AgentType } from "@/types/property";
import { saveRecord } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { calculatePrice } from "@/lib/pricing";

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

    // Use Merchant Wallet from Env
    const merchantWallet = process.env.NEXT_PUBLIC_CRE_MERCHANT_ADDRESS || process.env.NEXT_PUBLIC_RECEIVER_WALLET;

    if (!isPaid) {
        return new NextResponse(JSON.stringify({ error: "Payment Required" }), {
            status: 402,
            headers: {
                "WWW-Authenticate": `x402 realm="AgenticService", price="${price}", currency="USD", wallet="${merchantWallet}"`,
                "Content-Type": "application/json",
            },
        });
    }

    // 3. Process Upload (Multiple Files)
    try {
        const formData = await req.formData();
        const allFiles = formData.getAll("file") as File[]; // Get all files

        if (allFiles.length === 0) {
            return NextResponse.json({ error: "No files provided" }, { status: 400 });
        }

        // Upload to GCS
        const savedImageUrls: string[] = [];

        // Lazy import to import GCS util (which uses optional envs)
        const { uploadFileToGCS } = await import("@/lib/storage");

        for (const file of allFiles) {
            const mimeType = file.type || "application/octet-stream";
            if (mimeType.startsWith("image/")) {
                const extension = mimeType.split("/")[1] || "bin";
                const filename = `${crypto.randomUUID()}.${extension}`;
                const buffer = Buffer.from(await file.arrayBuffer());

                // Upload to GCS
                try {
                    const publicUrl = await uploadFileToGCS(buffer, filename, mimeType);
                    savedImageUrls.push(publicUrl);
                } catch (e) {
                    console.error("GCS Upload failed, falling back to mock URL (dev only check envs)", e);
                    // Fallback or throw? Let's just log and continue for dev safety if credentials missing
                }
            }
        }

        const agentType = (formData.get("agentType") as AgentType) || "property";
        const projectId = formData.get("projectId") as string | null;

        const darRecord = await extractDataFromDocument(allFiles, agentType);

        if (projectId) {
            darRecord.projectId = projectId;
        }

        // Assign Images
        // Hero image = first uploaded image, or null
        // Images array = all uploaded images
        darRecord.data.images = savedImageUrls;
        if (savedImageUrls.length > 0) {
            darRecord.data.imageUrl = savedImageUrls[0];
        } else if (darRecord.data.address && darRecord.agentType !== 'lease') {
            // Fallback: Search online for images (Only for Property Agent)
            try {
                console.log(`Searching online images for: ${darRecord.data.address}`);
                // @ts-ignore
                const { image_search } = await import("duckduckgo-images-api");
                const results = await image_search({ query: darRecord.data.address, moderate: true });

                const onlineImages = results
                    .slice(0, 6)
                    .map((r: any) => r.image)
                    .filter((url: string) => url.startsWith("http"));

                if (onlineImages.length > 0) {
                    darRecord.data.images = onlineImages;
                    darRecord.data.imageUrl = onlineImages[0];
                }
            } catch (searchErr) {
                console.error("Online search failed:", searchErr);
            }
        }

        // Add Payment Info
        if (authHeader) {
            darRecord.payment = {
                txHash: authHeader.replace("x402 ", ""),
                amount: price,
                token: "ETH", // Assuming ETH for now, will refine if token used
                timestamp: new Date().toISOString()
            };
        }

        if (walletAddress) {
            darRecord.ownerAddress = walletAddress;
        }

        // Save to DB
        console.log(`[UPLOAD] Saving record type: ${agentType}, owner: ${walletAddress}`);
        await saveRecord(darRecord);
        console.log(`[UPLOAD] Record saved with ID: ${darRecord.id}`);

        const responseData = {
            success: true,
            id: darRecord.id,
            micrositeUrl: darRecord.agentType === 'lease'
                ? `/lease/${darRecord.id}`
                : darRecord.agentType === 'podcast'
                    ? `/podcast/${darRecord.id}`
                    : `/site/${darRecord.id}`
        };
        console.log(`[UPLOAD] Returning response:`, responseData);

        return NextResponse.json(responseData);


    } catch (error: any) {
        console.error("UPLOAD API ERROR:", error);
        return NextResponse.json({
            error: "Processing failed",
            details: error.message
        }, { status: 500 });
    }
}
