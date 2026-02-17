#!/bin/bash

# Deploy script for Google Cloud Run
# Usage: ./deploy.sh [SERVICE_NAME]

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Starting Cloud Run Deployment...${NC}"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud command not found. Please install the Google Cloud SDK."
    exit 1
fi

# Detect project ID
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)
if [ -z "$PROJECT_ID" ]; then
    echo "⚠️  No project ID set. Please run 'gcloud init' or 'gcloud config set project [PROJECT_ID]'."
    exit 1
fi

echo -e "📂 Project ID: ${GREEN}$PROJECT_ID${NC}"

# Service Name (default to package.json name or folder name)
SERVICE_NAME=${1:-$(basename "$PWD")}
echo -e "📦 Service Name: ${GREEN}$SERVICE_NAME${NC}"

# Region (default to us-central1)
REGION="us-central1"

echo -e "${YELLOW}☁️  Deploying to Cloud Run (Source Deploy)...${NC}"
echo "   This might take a minute..."

# Run deployment
gcloud run deploy "$SERVICE_NAME" \
  --source . \
  --region "$REGION" \
  --allow-unauthenticated \
  --project "$PROJECT_ID"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Deployment Successful!${NC}"
else
    echo "❌ Deployment Failed."
    exit 1
fi
