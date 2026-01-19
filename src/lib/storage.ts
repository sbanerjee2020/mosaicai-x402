import { Storage } from '@google-cloud/storage';
import fs from 'fs';
import path from 'path';

const getStorage = () => new Storage();
const getBucketName = () => process.env.GCS_BUCKET_NAME || 'mosaicai-x402-agents-assets';

// Fallback Folder for Local Dev
const LOCAL_STORAGE_DIR = path.join(process.cwd(), 'public', 'temp_uploads');

export async function uploadFileToGCS(fileBuffer: Buffer, filename: string, contentType: string, folder?: string): Promise<string> {
    try {
        const storage = getStorage();
        const bucketName = getBucketName();
        const bucket = storage.bucket(bucketName);

        const destination = folder ? `${folder}/${filename}` : filename;
        const file = bucket.file(destination);

        await file.save(fileBuffer, {
            contentType,
            metadata: {
                cacheControl: 'public, max-age=31536000',
            },
        });

        return `https://storage.googleapis.com/${bucketName}/${destination}`;
    } catch (error) {
        console.warn("GCS Upload Unavailable, Falling back to Local Disk:", (error as any).message);

        // --- LOCAL DISK FALLBACK ---
        try {
            if (!fs.existsSync(LOCAL_STORAGE_DIR)) {
                fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
            }
            const relativePath = folder ? `${folder}-${filename}` : filename;
            const fullPath = path.join(LOCAL_STORAGE_DIR, relativePath);

            fs.writeFileSync(fullPath, fileBuffer);
            console.log(`[STORAGE] Saved to Local Disk: ${fullPath}`);

            // Return a relative URL that Next.js can resolve via /public
            return `/temp_uploads/${relativePath}`;
        } catch (fsError) {
            console.error("Local Disk Fallback Failed:", fsError);
            throw error; // Throw original GCS error if fallback also fails
        }
    }
}

export async function downloadFileFromGCS(url: string): Promise<{ buffer: Buffer, mimeType: string }> {
    try {
        if (url.startsWith("/temp_uploads/")) {
            // --- LOCAL DISK RETRIEVAL ---
            const relativePath = url.replace("/temp_uploads/", "");
            const fullPath = path.join(LOCAL_STORAGE_DIR, relativePath);

            if (!fs.existsSync(fullPath)) throw new Error("Local file not found");

            const buffer = fs.readFileSync(fullPath);
            const ext = path.extname(url).toLowerCase();
            const mimeType = ext === '.pdf' ? 'application/pdf' : (ext === '.wav' ? 'audio/wav' : 'application/octet-stream');

            return { buffer, mimeType };
        }

        const storage = getStorage();
        const bucketName = getBucketName();
        const bucket = storage.bucket(bucketName);

        const prefix = `https://storage.googleapis.com/${bucketName}/`;
        if (!url.startsWith(prefix)) throw new Error("Invalid GCS URL: " + url);

        const filePath = url.replace(prefix, "");
        const file = bucket.file(filePath);

        const [metadata] = await file.getMetadata();
        const [buffer] = await file.download();

        return {
            buffer,
            mimeType: metadata.contentType || "application/octet-stream"
        };
    } catch (error) {
        console.error("Storage Download Error:", error);
        throw error;
    }
}
