#!/bin/bash

# Echoes Google Cloud Deployment Script

set -e

echo "🌱 Deploying Echoes to Google Cloud Platform"
echo "============================================="

# Configuration
PROJECT_ID=${GOOGLE_CLOUD_PROJECT:-"echoes-app"}
REGION=${GCP_REGION:-"us-central1"}
SERVICE_NAME_BACKEND="echoes-backend"
SERVICE_NAME_FRONTEND="echoes-frontend"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    print_error "Google Cloud SDK is not installed. Please install it first."
    exit 1
fi

# Check if user is authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
    print_error "Not authenticated with Google Cloud. Please run 'gcloud auth login'"
    exit 1
fi

# Set project
print_status "Setting project to $PROJECT_ID"
gcloud config set project $PROJECT_ID

# Enable required APIs
print_status "Enabling required APIs..."
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable speech.googleapis.com
gcloud services enable vision.googleapis.com
gcloud services enable translate.googleapis.com

# Create Cloud SQL instance if it doesn't exist
print_status "Setting up Cloud SQL..."
if ! gcloud sql instances describe echoes-db --project=$PROJECT_ID &> /dev/null; then
    print_status "Creating Cloud SQL instance..."
    gcloud sql instances create echoes-db \
        --database-version=POSTGRES_15 \
        --tier=db-f1-micro \
        --region=$REGION \
        --storage-type=SSD \
        --storage-size=10GB \
        --backup \
        --enable-bin-log
else
    print_status "Cloud SQL instance already exists"
fi

# Create database if it doesn't exist
if ! gcloud sql databases describe echoes --instance=echoes-db --project=$PROJECT_ID &> /dev/null; then
    print_status "Creating database..."
    gcloud sql databases create echoes --instance=echoes-db
else
    print_status "Database already exists"
fi

# Create database user if it doesn't exist
if ! gcloud sql users describe echoes_user --instance=echoes-db --project=$PROJECT_ID &> /dev/null; then
    print_status "Creating database user..."
    gcloud sql users create echoes_user \
        --instance=echoes-db \
        --password=$(openssl rand -base64 32)
else
    print_status "Database user already exists"
fi

# Get connection name
CONNECTION_NAME="$PROJECT_ID:$REGION:echoes-db"

# Build and deploy backend
print_status "Building and deploying backend..."
cd backend

# Build backend image
gcloud builds submit --tag gcr.io/$PROJECT_ID/echoes-backend:latest

# Deploy backend to Cloud Run
gcloud run deploy $SERVICE_NAME_BACKEND \
    --image gcr.io/$PROJECT_ID/echoes-backend:latest \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars="DATABASE_URL=postgresql://echoes_user:password@/echoes?host=/cloudsql/$CONNECTION_NAME" \
    --set-env-vars="JWT_SECRET_KEY=$(openssl rand -base64 32)" \
    --set-env-vars="GOOGLE_CLOUD_PROJECT=$PROJECT_ID" \
    --set-env-vars="VERTEX_AI_LOCATION=$REGION" \
    --add-cloudsql-instances=$CONNECTION_NAME \
    --memory=1Gi \
    --cpu=1 \
    --max-instances=10

# Get backend URL
BACKEND_URL=$(gcloud run services describe $SERVICE_NAME_BACKEND --region=$REGION --format="value(status.url)")
print_status "Backend deployed at: $BACKEND_URL"

cd ..

# Build and deploy frontend
print_status "Building and deploying frontend..."
cd frontend

# Build frontend image
gcloud builds submit --tag gcr.io/$PROJECT_ID/echoes-frontend:latest

# Deploy frontend to Cloud Run
gcloud run deploy $SERVICE_NAME_FRONTEND \
    --image gcr.io/$PROJECT_ID/echoes-frontend:latest \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars="REACT_APP_API_URL=$BACKEND_URL" \
    --memory=512Mi \
    --cpu=1 \
    --max-instances=5

# Get frontend URL
FRONTEND_URL=$(gcloud run services describe $SERVICE_NAME_FRONTEND --region=$REGION --format="value(status.url)")
print_status "Frontend deployed at: $FRONTEND_URL"

cd ..

# Create service account for AI services
print_status "Setting up service account..."
if ! gcloud iam service-accounts describe echoes-ai@$PROJECT_ID.iam.gserviceaccount.com &> /dev/null; then
    gcloud iam service-accounts create echoes-ai \
        --display-name="Echoes AI Service Account" \
        --description="Service account for Echoes AI services"
    
    # Grant necessary permissions
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:echoes-ai@$PROJECT_ID.iam.gserviceaccount.com" \
        --role="roles/aiplatform.user"
    
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:echoes-ai@$PROJECT_ID.iam.gserviceaccount.com" \
        --role="roles/speech.client"
    
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:echoes-ai@$PROJECT_ID.iam.gserviceaccount.com" \
        --role="roles/vision.client"
    
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:echoes-ai@$PROJECT_ID.iam.gserviceaccount.com" \
        --role="roles/translate.client"
fi

# Create and download service account key
print_status "Creating service account key..."
gcloud iam service-accounts keys create echoes-ai-key.json \
    --iam-account=echoes-ai@$PROJECT_ID.iam.gserviceaccount.com

print_warning "Service account key saved to echoes-ai-key.json"
print_warning "Keep this file secure and add it to your .env file as GOOGLE_APPLICATION_CREDENTIALS"

# Set up monitoring
print_status "Setting up monitoring..."
gcloud services enable monitoring.googleapis.com

# Create uptime check
if ! gcloud monitoring uptime list --filter="displayName:Echoes Frontend" --format="value(name)" | grep -q .; then
    gcloud monitoring uptime create \
        --display-name="Echoes Frontend" \
        --http-check-path="/" \
        --http-check-port=443 \
        --http-check-use-ssl \
        --resource-type=uptime_url \
        --resource-labels=host=$FRONTEND_URL
fi

# Display deployment summary
echo ""
echo "🎉 Deployment completed successfully!"
echo "====================================="
echo "Frontend URL: $FRONTEND_URL"
echo "Backend URL: $BACKEND_URL"
echo "API Documentation: $BACKEND_URL/docs"
echo ""
echo "Next steps:"
echo "1. Add your API keys to the environment variables"
echo "2. Run database migrations: python backend/init_db.py"
echo "3. Create demo data: python backend/demo_data.py"
echo "4. Test the deployment with: python backend/test_complete.py"
echo ""
echo "Environment variables to set:"
echo "- GEMINI_API_KEY=your_gemini_api_key"
echo "- GOOGLE_APPLICATION_CREDENTIALS=path/to/echoes-ai-key.json"
echo ""
print_warning "Remember to secure your service account key and API keys!"
