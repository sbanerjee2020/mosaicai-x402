
import { Storage } from '@google-cloud/storage';

const getStorage = () => new Storage();
const getBucketName = () => process.env.GCS_BUCKET_NAME || 'mosaic-ai-uploads';

export async function uploadFileToGCS(fileBuffer: Buffer, filename: string, contentType: string): Promise<string> {
    try {
        const storage = getStorage();
        const bucketName = getBucketName();
        const bucket = storage.bucket(bucketName);
        const file = bucket.file(filename);

        await file.save(fileBuffer, {
            contentType,
            metadata: {
                cacheControl: 'public, max-age=31536000',
            },
        });

        // If bucket is public:
        return `https://storage.googleapis.com/${bucketName}/${filename}`;

        // If private, you'd generate a signed URL:
        // const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
        // return url;
    } catch (error) {
        console.error("GCS Upload Error:", error);
        throw error;
    }
}
