#!/bin/bash

# Configuration
PROJECT_ID=$(gcloud config get-value project)
SERVICE_NAME="mosaic-ai-agent-app"
REGION="us-central1"

# Load variables for build-time (Next.js NEXT_PUBLIC_)
if [ -f .env.local ]; then
  # Extract values
  CRE_TOKEN=$(grep ^NEXT_PUBLIC_CRE_TOKEN_ADDRESS .env.local | cut -d'=' -f2)
  MERCHANT_ADDR=$(grep ^NEXT_PUBLIC_CRE_MERCHANT_ADDRESS .env.local | cut -d'=' -f2)
  RECEIVER_WALLET=$(grep ^NEXT_PUBLIC_RECEIVER_WALLET .env.local | cut -d'=' -f2)
  STRIPE_PUB_KEY=$(grep ^NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY .env.local | cut -d'=' -f2)
  GEMINI_KEY=$(grep ^GEMINI_API_KEY .env.local | cut -d'=' -f2)
  MONGO_URI=$(grep ^MONGODB_URI .env.local | cut -d'=' -f2)
  STRIPE_SECRET=$(grep ^STRIPE_SECRET_KEY .env.local | cut -d'=' -f2)
else
  echo "⚠️ .env.local not found. Build may fail if variables are missing."
fi

echo "🚀 Starting deployment for $SERVICE_NAME to $PROJECT_ID..."

# 1. Build and push image to Artifact Registry (or GCR)
echo "📦 Building container image via Cloud Build..."
# Note: Next.js 15 may attempt to evaluate modules during build. 
# Real secrets are NOT passed to build to keep them out of layers.
# The app is now refactored to handle missing keys gracefully during build.
gcloud builds submit \
  --config cloudbuild.yaml \
  --substitutions=_SERVICE_NAME="$SERVICE_NAME",_NEXT_PUBLIC_CRE_TOKEN_ADDRESS="$CRE_TOKEN",_NEXT_PUBLIC_CRE_MERCHANT_ADDRESS="$MERCHANT_ADDR",_NEXT_PUBLIC_RECEIVER_WALLET="$RECEIVER_WALLET",_NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="$STRIPE_PUB_KEY"

# 2. Deploy to Cloud Run
echo "🚀 Deploying to Cloud Run with VPC networking..."

# Update DB name in MONGO_URI from 'tests' (or whatever) to 'mai-x402-agents'
# This replaces the string between the last / and the first ? (or end of string)
if [[ $MONGO_URI == *"?"* ]]; then
  # Has query params
  MONGO_URI_BASE=${MONGO_URI%%\?*}
  MONGO_URI_QUERY=${MONGO_URI#*\?}
  MONGO_URI_CLEAN=${MONGO_URI_BASE%/*}
else
  # No query params
  MONGO_URI_CLEAN=${MONGO_URI%/*}
fi

gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --network=network-mai-staging \
  --subnet=subnet-staging-external \
  --service-account="mosaic-ai-x402-agents-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --set-env-vars="NODE_ENV=production,GEMINI_API_KEY=$GEMINI_KEY,MONGODB_URI=$MONGO_URI_CLEAN,STRIPE_SECRET_KEY=$STRIPE_SECRET,NEXT_PUBLIC_CRE_TOKEN_ADDRESS=$CRE_TOKEN,NEXT_PUBLIC_CRE_MERCHANT_ADDRESS=$MERCHANT_ADDR,NEXT_PUBLIC_RECEIVER_WALLET=$RECEIVER_WALLET,NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$STRIPE_PUB_KEY,GCS_BUCKET_NAME=mosaicai-x402-agents-assets"

echo "✅ Deployment complete!"
gcloud run services describe $SERVICE_NAME --region $REGION --format='value(status.url)'
