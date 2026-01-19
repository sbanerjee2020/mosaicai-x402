
import { Storage } from '@google-cloud/storage';

const projectId = 'mosaicai-genie-dev';
const bucketName = 'mosaicai-x402-agents-assets';
const storage = new Storage({ projectId });

async function createBucket() {
    try {
        console.log(`[TEST] Creating bucket '${bucketName}' in project '${projectId}'...`);
        const [bucket] = await storage.createBucket(bucketName, {
            location: 'us-central1',
            storageClass: 'STANDARD',
        });
        console.log(`[TEST] SUCCESS! Bucket '${bucket.name}' created.`);
    } catch (error) {
        console.error(`[TEST] FAILED:`, error.message);
        if (error.message.includes('already exists')) {
            console.log("[TEST] It seems the bucket already exists or the name is taken.");
        }
    }
}

createBucket();
