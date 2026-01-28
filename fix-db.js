const mongoose = require('mongoose');

const uri = "mongodb://x402_user:MATy2026WDNext%21@136.113.30.108:32035/?authSource=admin";

async function run() {
    try {
        console.log("Connecting...");
        await mongoose.connect(uri);
        console.log("Connected.");

        const collection = mongoose.connection.collection('users');

        try {
            const indexes = await collection.indexes();
            console.log("Indexes before:", JSON.stringify(indexes, null, 2));
        } catch (e) {
            console.log("Could not list indexes (maybe collection empty):", e.message);
        }

        try {
            await collection.dropIndex('walletAddress_1');
            console.log("Dropped walletAddress_1");
        } catch (e) {
            console.log("Error dropping walletAddress_1:", e.message);
        }

        try {
            const indexesAfter = await collection.indexes();
            console.log("Indexes after:", JSON.stringify(indexesAfter, null, 2));
        } catch (e) {
            // ignore
        }

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected.");
    }
}

run();
