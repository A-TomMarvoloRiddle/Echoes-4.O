@echo off
echo 🌱 Deploying Echoes to Google Cloud Platform
echo =============================================

REM Configuration
set PROJECT_ID=%GOOGLE_CLOUD_PROJECT%
if "%PROJECT_ID%"=="" set PROJECT_ID=echoes-app
set REGION=%GCP_REGION%
if "%REGION%"=="" set REGION=us-central1
set SERVICE_NAME_BACKEND=echoes-backend
set SERVICE_NAME_FRONTEND=echoes-frontend

REM Check if gcloud is installed
gcloud version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Google Cloud SDK is not installed. Please install it first.
    pause
    exit /b 1
)

REM Check if user is authenticated
gcloud auth list --filter=status:ACTIVE --format="value(account)" | findstr . >nul
if %errorlevel% neq 0 (
    echo ❌ Not authenticated with Google Cloud. Please run 'gcloud auth login'
    pause
    exit /b 1
)

REM Set project
echo ✅ Setting project to %PROJECT_ID%
gcloud config set project %PROJECT_ID%

REM Enable required APIs
echo ✅ Enabling required APIs...
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable speech.googleapis.com
gcloud services enable vision.googleapis.com
gcloud services enable translate.googleapis.com

REM Create Cloud SQL instance if it doesn't exist
echo ✅ Setting up Cloud SQL...
gcloud sql instances describe echoes-db --project=%PROJECT_ID% >nul 2>&1
if %errorlevel% neq 0 (
    echo ✅ Creating Cloud SQL instance...
    gcloud sql instances create echoes-db ^
        --database-version=POSTGRES_15 ^
        --tier=db-f1-micro ^
        --region=%REGION% ^
        --storage-type=SSD ^
        --storage-size=10GB ^
        --backup ^
        --enable-bin-log
) else (
    echo ✅ Cloud SQL instance already exists
)

REM Create database if it doesn't exist
gcloud sql databases describe echoes --instance=echoes-db --project=%PROJECT_ID% >nul 2>&1
if %errorlevel% neq 0 (
    echo ✅ Creating database...
    gcloud sql databases create echoes --instance=echoes-db
) else (
    echo ✅ Database already exists
)

REM Create database user if it doesn't exist
gcloud sql users describe echoes_user --instance=echoes-db --project=%PROJECT_ID% >nul 2>&1
if %errorlevel% neq 0 (
    echo ✅ Creating database user...
    gcloud sql users create echoes_user ^
        --instance=echoes-db ^
        --password=echoes_password_123
) else (
    echo ✅ Database user already exists
)

REM Get connection name
set CONNECTION_NAME=%PROJECT_ID%:%REGION%:echoes-db

REM Build and deploy backend
echo ✅ Building and deploying backend...
cd backend

REM Build backend image
gcloud builds submit --tag gcr.io/%PROJECT_ID%/echoes-backend:latest

REM Deploy backend to Cloud Run
gcloud run deploy %SERVICE_NAME_BACKEND% ^
    --image gcr.io/%PROJECT_ID%/echoes-backend:latest ^
    --platform managed ^
    --region %REGION% ^
    --allow-unauthenticated ^
    --set-env-vars="DATABASE_URL=postgresql://echoes_user:echoes_password_123@/echoes?host=/cloudsql/%CONNECTION_NAME%" ^
    --set-env-vars="JWT_SECRET_KEY=echoes_jwt_secret_key_123" ^
    --set-env-vars="GOOGLE_CLOUD_PROJECT=%PROJECT_ID%" ^
    --set-env-vars="VERTEX_AI_LOCATION=%REGION%" ^
    --add-cloudsql-instances=%CONNECTION_NAME% ^
    --memory=1Gi ^
    --cpu=1 ^
    --max-instances=10

REM Get backend URL
for /f "tokens=*" %%i in ('gcloud run services describe %SERVICE_NAME_BACKEND% --region=%REGION% --format="value(status.url)"') do set BACKEND_URL=%%i
echo ✅ Backend deployed at: %BACKEND_URL%

cd ..

REM Build and deploy frontend
echo ✅ Building and deploying frontend...
cd frontend

REM Build frontend image
gcloud builds submit --tag gcr.io/%PROJECT_ID%/echoes-frontend:latest

REM Deploy frontend to Cloud Run
gcloud run deploy %SERVICE_NAME_FRONTEND% ^
    --image gcr.io/%PROJECT_ID%/echoes-frontend:latest ^
    --platform managed ^
    --region %REGION% ^
    --allow-unauthenticated ^
    --set-env-vars="REACT_APP_API_URL=%BACKEND_URL%" ^
    --memory=512Mi ^
    --cpu=1 ^
    --max-instances=5

REM Get frontend URL
for /f "tokens=*" %%i in ('gcloud run services describe %SERVICE_NAME_FRONTEND% --region=%REGION% --format="value(status.url)"') do set FRONTEND_URL=%%i
echo ✅ Frontend deployed at: %FRONTEND_URL%

cd ..

REM Create service account for AI services
echo ✅ Setting up service account...
gcloud iam service-accounts describe echoes-ai@%PROJECT_ID%.iam.gserviceaccount.com >nul 2>&1
if %errorlevel% neq 0 (
    gcloud iam service-accounts create echoes-ai ^
        --display-name="Echoes AI Service Account" ^
        --description="Service account for Echoes AI services"
    
    REM Grant necessary permissions
    gcloud projects add-iam-policy-binding %PROJECT_ID% ^
        --member="serviceAccount:echoes-ai@%PROJECT_ID%.iam.gserviceaccount.com" ^
        --role="roles/aiplatform.user"
    
    gcloud projects add-iam-policy-binding %PROJECT_ID% ^
        --member="serviceAccount:echoes-ai@%PROJECT_ID%.iam.gserviceaccount.com" ^
        --role="roles/speech.client"
    
    gcloud projects add-iam-policy-binding %PROJECT_ID% ^
        --member="serviceAccount:echoes-ai@%PROJECT_ID%.iam.gserviceaccount.com" ^
        --role="roles/vision.client"
    
    gcloud projects add-iam-policy-binding %PROJECT_ID% ^
        --member="serviceAccount:echoes-ai@%PROJECT_ID%.iam.gserviceaccount.com" ^
        --role="roles/translate.client"
)

REM Create and download service account key
echo ✅ Creating service account key...
gcloud iam service-accounts keys create echoes-ai-key.json ^
    --iam-account=echoes-ai@%PROJECT_ID%.iam.gserviceaccount.com

echo ⚠️ Service account key saved to echoes-ai-key.json
echo ⚠️ Keep this file secure and add it to your .env file as GOOGLE_APPLICATION_CREDENTIALS

REM Set up monitoring
echo ✅ Setting up monitoring...
gcloud services enable monitoring.googleapis.com

REM Display deployment summary
echo.
echo 🎉 Deployment completed successfully!
echo =====================================
echo Frontend URL: %FRONTEND_URL%
echo Backend URL: %BACKEND_URL%
echo API Documentation: %BACKEND_URL%/docs
echo.
echo Next steps:
echo 1. Add your API keys to the environment variables
echo 2. Run database migrations: python backend/init_db.py
echo 3. Create demo data: python backend/demo_data.py
echo 4. Test the deployment with: python backend/test_complete.py
echo.
echo Environment variables to set:
echo - GEMINI_API_KEY=your_gemini_api_key
echo - GOOGLE_APPLICATION_CREDENTIALS=path/to/echoes-ai-key.json
echo.
echo ⚠️ Remember to secure your service account key and API keys!

pause
