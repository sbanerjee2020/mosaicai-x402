
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from 'fs';
import path from 'path';

// Manual env reading
const envPath = path.join(process.cwd(), '.env.local');
const env = fs.readFileSync(envPath, 'utf8');
const apiKey = env.match(/GEMINI_API_KEY=(.*)/)?.[1];

const genAI = new GoogleGenerativeAI(apiKey);

async function probeModel(modelName) {
    console.log(`Probing ${modelName}...`);
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello?");
        const response = await result.response;
        console.log(`[SUCCESS] ${modelName} is available.`);
        return true;
    } catch (error) {
        console.log(`[FAILED] ${modelName}: ${error.message.split('\n')[0]}`);
        return false;
    }
}

async function main() {
    await probeModel("gemini-1.5-flash");
    await probeModel("gemini-1.5-flash-001");
    await probeModel("gemini-1.5-pro");
    await probeModel("gemini-1.5-flash-latest");
    await probeModel("gemini-2.5-flash");
}

main();
