# 🌱 Echoes Setup Instructions

Complete setup guide for the Echoes AI-Powered Emotional Growth Companion.

## Quick Start (5 minutes)

### 1. Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- Docker and Docker Compose (optional)

### 2. Clone and Setup
```bash
# Clone the repository
git clone <repository-url>
cd echoes

# Copy environment file
cp env.example .env
# Edit .env with your API keys (optional for demo)
```

### 3. Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Start database (using Docker)
docker-compose up db -d

# Create demo data
python demo_data.py

# Start backend server
uvicorn main:app --reload --port 8000
```

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### 5. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Detailed Setup

### Environment Configuration

Create `.env` file in the root directory:

```env
# Google Cloud Configuration (Optional for demo)
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json

# Vertex AI Configuration (Optional for demo)
VERTEX_AI_LOCATION=us-central1
GEMINI_API_KEY=your-gemini-api-key

# Database Configuration
DATABASE_URL=postgresql://echoes_user:echoes_password@localhost:5432/echoes

# Authentication
JWT_SECRET_KEY=your-super-secret-jwt-key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440

# Frontend Configuration
REACT_APP_API_URL=http://localhost:8000

# Crisis Support
CRISIS_HOTLINE=988
CRISIS_TEXT=741741
CRISIS_WEBSITE=https://suicidepreventionlifeline.org
```

### Database Setup

#### Option 1: Docker (Recommended)
```bash
# Start PostgreSQL with Docker
docker-compose up db -d

# Check if database is running
docker-compose ps
```

#### Option 2: Local PostgreSQL
```bash
# Install PostgreSQL
# Create database
createdb echoes

# Update DATABASE_URL in .env
DATABASE_URL=postgresql://username:password@localhost:5432/echoes
```

### Backend Development

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations (if using Alembic)
alembic upgrade head

# Create demo data
python demo_data.py

# Start development server
uvicorn main:app --reload --port 8000
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

### Testing

```bash
# Test backend API
cd backend
python test_api.py

# Test frontend (if tests exist)
cd frontend
npm test
```

## Production Deployment

### Google Cloud Platform

#### 1. Setup GCP Project
```bash
# Install Google Cloud SDK
# Authenticate
gcloud auth login

# Create project
gcloud projects create echoes-app

# Set project
gcloud config set project echoes-app

# Enable APIs
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable aiplatform.googleapis.com
```

#### 2. Setup Cloud SQL
```bash
# Create Cloud SQL instance
gcloud sql instances create echoes-db \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=us-central1

# Create database
gcloud sql databases create echoes --instance=echoes-db

# Create user
gcloud sql users create echoes_user \
    --instance=echoes-db \
    --password=your-secure-password
```

#### 3. Deploy Backend
```bash
# Build and push image
cd backend
gcloud builds submit --tag gcr.io/echoes-app/echoes-backend

# Deploy to Cloud Run
gcloud run deploy echoes-backend \
    --image gcr.io/echoes-app/echoes-backend \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --set-env-vars="DATABASE_URL=postgresql://echoes_user:password@/echoes?host=/cloudsql/echoes-app:us-central1:echoes-db"
```

#### 4. Deploy Frontend
```bash
# Build and push image
cd frontend
gcloud builds submit --tag gcr.io/echoes-app/echoes-frontend

# Deploy to Cloud Run
gcloud run deploy echoes-frontend \
    --image gcr.io/echoes-app/echoes-frontend \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated
```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or build individual services
docker build -t echoes-backend ./backend
docker build -t echoes-frontend ./frontend
```

## API Keys Setup (Optional for Demo)

### Google Cloud APIs

1. **Vertex AI**: Enable Vertex AI API in GCP Console
2. **Speech-to-Text**: Enable Cloud Speech-to-Text API
3. **Vision AI**: Enable Cloud Vision API
4. **Service Account**: Create service account with required permissions

### Gemini API

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create API key
3. Add to `.env` file

## Troubleshooting

### Common Issues

#### Backend Won't Start
```bash
# Check Python version
python --version  # Should be 3.9+

# Check dependencies
pip list

# Check database connection
python -c "from database import engine; print('DB OK')"
```

#### Frontend Won't Start
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node version
node --version  # Should be 18+
```

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check database logs
docker-compose logs db

# Reset database
docker-compose down -v
docker-compose up db -d
```

#### API Connection Issues
```bash
# Check if backend is running
curl http://localhost:8000/health

# Check CORS settings in backend
# Check REACT_APP_API_URL in frontend
```

### Performance Issues

#### Slow API Responses
- Check database indexes
- Optimize queries
- Add caching (Redis)
- Use connection pooling

#### Frontend Performance
- Enable gzip compression
- Optimize images
- Use code splitting
- Enable service worker

## Security Considerations

### Production Checklist
- [ ] Change default JWT secret
- [ ] Use HTTPS in production
- [ ] Enable CORS properly
- [ ] Set up rate limiting
- [ ] Use environment variables for secrets
- [ ] Enable database encryption
- [ ] Set up monitoring and logging
- [ ] Regular security updates

### Data Privacy
- [ ] Implement data encryption
- [ ] Set up data retention policies
- [ ] Enable audit logging
- [ ] Regular security audits
- [ ] GDPR compliance (if applicable)

## Monitoring and Logging

### Application Monitoring
```bash
# Install monitoring tools
pip install sentry-sdk

# Configure logging
# Set up Cloud Logging in GCP
# Set up Cloud Monitoring
```

### Health Checks
- Backend: `GET /health`
- Frontend: `GET /` (should return 200)
- Database: Connection test

## Support

### Documentation
- API Docs: http://localhost:8000/docs
- Frontend Storybook: (if implemented)
- Architecture docs: See README.md

### Getting Help
1. Check this setup guide
2. Review demo script: `DEMO_SCRIPT.md`
3. Check API documentation
4. Review error logs
5. Test with demo data

---

**Note**: This application is designed for demonstration purposes. For production use, additional security, monitoring, and compliance measures should be implemented.
