import { NextRequest, NextResponse } from "next/server";
import { getRecord, updateRecord } from "@/lib/db";
import { generatePodcastAudio } from "@/lib/tts";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { id } = body;
        const walletAddress = req.headers.get("x-wallet-address");

        if (!id || !walletAddress) {
            return NextResponse.json({ error: "Missing ID or wallet address" }, { status: 400 });
        }

        const record = await getRecord(id);
        const storedAddress = record?.ownerAddress?.toLowerCase();
        const incomingAddress = walletAddress.toLowerCase();

        console.log(`[AUDIO_GEN] Comparison: Stored(${storedAddress}) vs Incoming(${incomingAddress})`);

        if (!record || storedAddress !== incomingAddress) {
            console.warn(`[AUDIO_GEN] Unauthorized or not found. Record: ${!!record}, Match: ${storedAddress === incomingAddress}`);
            return NextResponse.json({
                error: "Record not found or unauthorized",
                details: `Stored: ${storedAddress}, Incoming: ${incomingAddress}`
            }, { status: 404 });
        }

        if (!record.podcastData || !record.podcastData.script) {
            return NextResponse.json({ error: "Record has no podcast script" }, { status: 400 });
        }

        // 1. Generate Audio Buffer
        console.log(`[AUDIO_GEN] Generating audio for record: ${id}`);
        const audioBuffer = await generatePodcastAudio(record.podcastData.script);

        // 2. Upload to GCS (replaces local storage)
        const { uploadFileToGCS } = await import("@/lib/storage");
        const filename = `podcast-${id}.wav`;

        console.log(`[AUDIO_GEN] Uploading to GCS: ${filename} (Folder: ${walletAddress})`);
        const audioUrl = await uploadFileToGCS(audioBuffer, filename, "audio/wav", walletAddress);

        // 3. Update Record in DB
        console.log(`[AUDIO_GEN] Updating record with audioUrl: ${audioUrl}`);
        const updatedPodcastData = {
            ...record.podcastData,
            audioUrl
        };

        const success = await updateRecord(id, walletAddress, { podcastData: updatedPodcastData });

        if (!success) {
            throw new Error("Failed to update record in database");
        }

        return NextResponse.json({ success: true, audioUrl });
    } catch (error: any) {
        console.error("[AUDIO_GEN_ERROR]", error);
        return NextResponse.json({ error: "Audio generation failed", details: error.message }, { status: 500 });
    }
}
