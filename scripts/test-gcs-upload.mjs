
import { Storage } from '@google-cloud/storage';

const projectId = 'mosaicai-genie-dev';
const bucketName = 'mosaicai-x402-agents-assets';
const storage = new Storage({ projectId });

const walletAddress = "0xTestWalletAddress";
const filename = `test-upload-${Date.now()}.txt`;
const content = "This is a test file to verify GCS connectivity after bucket creation.";
const destination = `${walletAddress}/${filename}`;

async function testUpload() {
    console.log(`[TEST] Target Bucket: ${bucketName}`);
    console.log(`[TEST] Target Path: ${destination}`);

    try {
        const bucket = storage.bucket(bucketName);
        const file = bucket.file(destination);

        console.log(`[TEST] Uploading...`);
        await file.save(Buffer.from(content), {
            contentType: 'text/plain',
            metadata: {
                cacheControl: 'public, max-age=3600',
            },
        });

        const publicUrl = `https://storage.googleapis.com/${bucketName}/${destination}`;
        console.log(`[TEST] SUCCESS! File uploaded successfully.`);
        console.log(`[TEST] URL: ${publicUrl}`);
    } catch (error) {
        console.error(`[TEST] FAILED:`, error.message);
    }
}

testUpload();
