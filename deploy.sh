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
  GEMINI_KEY=$(grep ^GEMINI_API_KEY .env.local | cut -d'=' -f2)
else
  echo "⚠️ .env.local not found. Build may fail if variables are missing."
fi

echo "🚀 Starting deployment for $SERVICE_NAME to $PROJECT_ID..."

# 1. Build and push image to Artifact Registry (or GCR)
echo "📦 Building container image via Cloud Build..."
gcloud builds submit \
  --config cloudbuild.yaml \
  --substitutions=_SERVICE_NAME="$SERVICE_NAME",_NEXT_PUBLIC_CRE_TOKEN_ADDRESS="$CRE_TOKEN",_NEXT_PUBLIC_CRE_MERCHANT_ADDRESS="$MERCHANT_ADDR",_NEXT_PUBLIC_RECEIVER_WALLET="$RECEIVER_WALLET"

# 2. Deploy to Cloud Run
echo "🚀 Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --set-env-vars="NODE_ENV=production,GEMINI_API_KEY=$GEMINI_KEY,NEXT_PUBLIC_CRE_TOKEN_ADDRESS=$CRE_TOKEN,NEXT_PUBLIC_CRE_MERCHANT_ADDRESS=$MERCHANT_ADDR,NEXT_PUBLIC_RECEIVER_WALLET=$RECEIVER_WALLET"

echo "✅ Deployment complete!"
gcloud run services describe $SERVICE_NAME --region $REGION --format='value(status.url)'
