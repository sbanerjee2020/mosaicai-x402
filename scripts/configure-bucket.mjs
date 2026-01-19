
import { Storage } from '@google-cloud/storage';

const projectId = 'mosaicai-genie-dev';
const bucketName = 'mosaicai-x402-agents-assets';
const storage = new Storage({ projectId });

async function configureBucket() {
    try {
        const bucket = storage.bucket(bucketName);

        // 1. Grant public access via IAM (Required for Uniform Bucket-Level Access)
        console.log(`[CONFIG] Granting public read access via IAM to '${bucketName}'...`);
        const [policy] = await bucket.iam.getPolicy({ requestedPolicyVersion: 3 });

        // Add allUsers as Storage Object Viewer
        policy.bindings.push({
            role: 'roles/storage.objectViewer',
            members: ['allUsers'],
        });

        await bucket.iam.setPolicy(policy);
        console.log(`[CONFIG] SUCCESS: Bucket is now public via IAM.`);

        // 2. Configure CORS
        console.log(`[CONFIG] Setting CORS policy...`);
        await bucket.setCorsConfiguration([
            {
                maxAgeSeconds: 3600,
                method: ['GET', 'HEAD', 'OPTIONS'],
                origin: ['*'],
                responseHeader: ['Content-Type', 'Access-Control-Allow-Origin'],
            },
        ]);
        console.log(`[CONFIG] SUCCESS: CORS policy updated.`);

    } catch (error) {
        console.error(`[CONFIG] FAILED:`, error.message);
    }
}

configureBucket();