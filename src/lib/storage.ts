
import { Storage } from '@google-cloud/storage';

const storage = new Storage({
    // Credentials will be auto-detected from environment:
    // GOOGLE_APPLICATION_CREDENTIALS path or standard GCloud env vars.
    // If running in GCloud run/functions, this uses Metadata server.
});

// Bucket name from env or default
const BUCKET_NAME = process.env.GCS_BUCKET_NAME || 'mosaic-ai-uploads';

export async function uploadFileToGCS(fileBuffer: Buffer, filename: string, contentType: string): Promise<string> {
    try {
        const bucket = storage.bucket(BUCKET_NAME);
        const file = bucket.file(filename);

        await file.save(fileBuffer, {
            contentType,
            metadata: {
                cacheControl: 'public, max-age=31536000',
            },
        });

        // If bucket is public:
        return `https://storage.googleapis.com/${BUCKET_NAME}/${filename}`;

        // If private, you'd generate a signed URL:
        // const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
        // return url;
    } catch (error) {
        console.error("GCS Upload Error:", error);
        throw error;
    }
}
