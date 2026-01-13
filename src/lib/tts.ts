
/**
 * Generates audio for a podcast script using Gemini's native multimodal output.
 * We use the specialized "gemini-2.5-flash-preview-tts" model found in the environment.
 */
export async function generatePodcastAudio(script: { speaker: 'Alex' | 'Jamie', text: string }[]): Promise<Buffer> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

    // Found this specific model in the models list which supports TTS
    const MODEL_NAME = "gemini-2.5-flash-preview-tts";
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

    const fullScript = script.map(s => `${s.speaker}: ${s.text}`).join("\n\n");

    console.log(`[GEMINI_AUDIO] Generating audio with dedicated model ${MODEL_NAME}...`);

    const prompt = `
    Synthesize this podcast script into a high-quality audio recording.
    There are two speakers:
    - Alex: A professional, engaging female host.
    - Jamie: A knowledgeable, deep-voiced male market expert.
    
    Please ensure the voices are distinct and the tone is conversational.
    
    Script:
    ${fullScript}
    `;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    responseModalities: ["AUDIO"]
                }
            })
        });

        if (!response.ok) {
            const err = await response.json();
            console.error("[GEMINI_REST_ERROR]", JSON.stringify(err, null, 2));

            // Fallback message if this specific model also fails (though unlikely for a TTS model)
            throw new Error(`Gemini TTS API failed: ${err.error?.message || response.statusText}`);
        }

        const data = await response.json();

        // Parse the candidates for audio
        const candidate = data.candidates?.[0];
        const parts = candidate?.content?.parts;
        const audioPart = parts?.find((p: any) => p.inlineData && p.inlineData.mimeType.startsWith("audio/"));

        if (audioPart && audioPart.inlineData) {
            console.log(`[GEMINI_AUDIO] Audio generated! Mime: ${audioPart.inlineData.mimeType}`);
            let buffer: any = Buffer.from(audioPart.inlineData.data, 'base64');

            // Handle Raw PCM (audio/L16) by adding a WAV header
            if (audioPart.inlineData.mimeType.includes("audio/L16")) {
                console.log("[GEMINI_AUDIO] Detected Raw PCM. Adding WAV Header...");
                // Extract rate, default to 24000 if not found
                const rateMatch = audioPart.inlineData.mimeType.match(/rate=(\d+)/);
                const sampleRate = rateMatch ? parseInt(rateMatch[1]) : 24000;
                buffer = addWavHeader(buffer, sampleRate, 1, 16);
            }

            return buffer;
        }

        console.warn("[GEMINI_AUDIO] No audio inlineData found. Full response:", JSON.stringify(data, null, 2));
        throw new Error("Gemini returned a response but no audio data found.");

    } catch (error) {
        console.error("[GEMINI_AUDIO_ERROR]", error);
        throw error;
    }
}

/**
 * Wraps raw PCM data in a standard WAV header.
 */
function addWavHeader(pcmData: Buffer, sampleRate: number, numChannels: number = 1, bitDepth: number = 16): Buffer {
    const header = Buffer.alloc(44);
    const dataLength = pcmData.length;
    const fileSize = 36 + dataLength;

    // RIFF chunk
    header.write('RIFF', 0);
    header.writeUInt32LE(fileSize, 4);
    header.write('WAVE', 8);

    // fmt subchunk
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16); // Subchunk1Size
    header.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
    header.writeUInt16LE(numChannels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(sampleRate * numChannels * (bitDepth / 8), 28); // ByteRate
    header.writeUInt16LE(numChannels * (bitDepth / 8), 32); // BlockAlign
    header.writeUInt16LE(bitDepth, 34); // BitsPerSample

    // data subchunk
    header.write('data', 36);
    header.writeUInt32LE(dataLength, 40);

    return Buffer.concat([header, pcmData]) as any;
}
