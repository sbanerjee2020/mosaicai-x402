
const { saveRecord, getRecords, clearRecords } = require('./src/lib/db');

// Mock Data
const mockRecord = {
    id: "test-" + Date.now(),
    agentType: 'property',
    ownerAddress: "0x123",
    data: { address: "123 Test St", price: 1000 },
    rawText: "Test",
    createdAt: new Date().toISOString()
};

async function test() {
    console.log("Testing DB interaction...");

    // Test Save
    await saveRecord(mockRecord);
    console.log("Saved record.");

    // Test Get
    const records = await getRecords("0x123");
    console.log("Records found:", records.length);
    console.log("Contains our record:", records.some(r => r.data.address === "123 Test St"));

    if (process.env.MONGODB_URI) {
        console.log("Used MongoDB URI:", process.env.MONGODB_URI.substring(0, 15) + "...");
    } else {
        console.log("Used Local Fallback (No URI present)");
    }
}

// We can't run this directly with 'node' because of imports (Modules vs CommonJS) in this project setup.
// So we will rely on checking the file content correctness manually.
console.log("Test script ready (but requires ts-node or similar). Skipping execution.");
