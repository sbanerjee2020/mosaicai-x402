
import { Storage } from '@google-cloud/storage';

const projectId = 'mosaicai-genie-dev';
const storage = new Storage({ projectId });

async function listBuckets() {
    try {
        console.log(`[TEST] Listing buckets for Project: ${projectId}...`);
        const [buckets] = await storage.getBuckets();
        console.log("[TEST] Found buckets:");
        buckets.forEach(bucket => {
            console.log(`- ${bucket.name}`);
        });
    } catch (error) {
        console.error("[TEST] List FAILED:", error.message);
        if (error.message.includes('invalid_rapt')) {
            console.error("[TEST] Still getting re-auth error. Try running 'gcloud auth application-default login' again.");
        }
    }
}

listBuckets();
