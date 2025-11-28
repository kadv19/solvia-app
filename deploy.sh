#!/bin/bash

# Solvia - Google Cloud Run Deployment Script
# Make sure you have gcloud CLI installed and authenticated

set -e

echo "🚀 Solvia Deployment to Google Cloud Run"
echo "=========================================="

# Configuration
PROJECT_ID="solvia-479221"  # CHANGE THIS to your GCP project ID
REGION="us-central1"
SERVICE_NAME="solvia"

# MongoDB Atlas Connection
MONGODB_URI="mongodb+srv://solvia-admin:c8t6hxUmBkevaCpi@ecom.7uc8fud.mongodb.net/?appName=ECOM"

# Email Configuration
EMAIL_USER="advaithk0019@gmail.com"
EMAIL_APP_PASSWORD="wbbc fxee zefn nozk"
HR_EMAIL_ADDRESS="advaithk0019@gmail.com"

# Gemini API
GEMINI_API_KEY="AIzaSyD2LpcGc0fyQiaNWYNK9A6CmrUIiIi86QI"

# Generate NextAuth Secret
NEXTAUTH_SECRET=$(openssl rand -base64 32)

echo ""
echo "📋 Configuration:"
echo "  Project ID: $PROJECT_ID"
echo "  Region: $REGION"
echo "  Service: $SERVICE_NAME"
echo ""

# Check if project ID is set
if [ "$PROJECT_ID" = "your-project-id" ]; then
    echo "❌ Error: Please set your PROJECT_ID in this script"
    echo "   Find your project ID at: https://console.cloud.google.com"
    exit 1
fi

# Confirm deployment
read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 1
fi

echo ""
echo "1️⃣  Setting up gcloud..."
gcloud config set project $PROJECT_ID

echo ""
echo "2️⃣  Enabling required APIs..."
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable cloudbuild.googleapis.com

echo ""
echo "3️⃣  Building Docker image..."
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

echo ""
echo "4️⃣  Deploying to Cloud Run..."

# First deployment to get the URL
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --max-instances 10 \
  --set-env-vars "MONGODB_URI=$MONGODB_URI" \
  --set-env-vars "GEMINI_API_KEY=$GEMINI_API_KEY" \
  --set-env-vars "NEXTAUTH_SECRET=$NEXTAUTH_SECRET" \
  --set-env-vars "EMAIL_USER=$EMAIL_USER" \
  --set-env-vars "EMAIL_APP_PASSWORD=$EMAIL_APP_PASSWORD" \
  --set-env-vars "HR_EMAIL_ADDRESS=$HR_EMAIL_ADDRESS"

echo ""
echo "5️⃣  Getting service URL..."
SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region $REGION --format 'value(status.url)')

echo ""
echo "6️⃣  Updating NEXTAUTH_URL..."
gcloud run services update $SERVICE_NAME \
  --region $REGION \
  --update-env-vars "NEXTAUTH_URL=$SERVICE_URL"

echo ""
echo "✅ Deployment Complete!"
echo "=========================================="
echo "🌐 Your app is live at: $SERVICE_URL"
echo ""
echo "📝 Next steps:"
echo "  1. Visit $SERVICE_URL"
echo "  2. Test signup/login"
echo "  3. Test quiz submission"
echo "  4. Check your email for reports"
echo ""
echo "💡 To view logs:"
echo "   gcloud run services logs read $SERVICE_NAME --region $REGION"
echo ""
