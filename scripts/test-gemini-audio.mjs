
import fs from 'fs';
import path from 'path';

// Manual env reading
const envPath = path.join(process.cwd(), '.env.local');
// Handle possible missing file
if (!fs.existsSync(envPath)) {
    console.error(".env.local not found");
    process.exit(1);
}
const env = fs.readFileSync(envPath, 'utf8');
const apiKey = env.match(/GEMINI_API_KEY=(.*)/)?.[1];

if (!apiKey) {
    console.error("No API KEY found");
    process.exit(1);
}

const MODEL_NAME = "gemini-2.5-flash-preview-tts";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

async function testAudio() {
    console.log(`Testing Audio Gen with ${MODEL_NAME}...`);

    // Short script for testing
    const prompt = `
    Synthesize this text into audio:
    "Hello! This is a test of the Gemini audio generation capabilities."
    `;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseModalities: ["AUDIO"] }
            })
        });

        if (!response.ok) {
            const err = await response.json();
            console.error("API Error:", JSON.stringify(err, null, 2));
            return;
        }

        const data = await response.json();
        const candidate = data.candidates?.[0];
        const part = candidate?.content?.parts?.[0];

        if (part && part.inlineData) {
            console.log("MIME Type:", part.inlineData.mimeType);
            console.log("Data Length (Base64):", part.inlineData.data.length);
            console.log("First 50 chars of Base64:", part.inlineData.data.substring(0, 50));

            const buffer = Buffer.from(part.inlineData.data, 'base64');
            console.log("Buffer size:", buffer.length);
            console.log("First 20 bytes hex:", buffer.subarray(0, 20).toString('hex'));

            const outFile = "test-audio-output.bin";
            fs.writeFileSync(outFile, buffer);
            console.log(`Saved to ${outFile}`);
        } else {
            console.log("No inlineData found.");
            console.log(JSON.stringify(data, null, 2));
        }

    } catch (e) {
        console.error("Script Error:", e);
    }
}

testAudio();
