from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routers
from routers import auth, journal, roleplay, growth, crisis

# Import database
from database import engine, Base

# Import all models to ensure they're registered
from models import *

security = HTTPBearer()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Starting Echoes API...")
    
    # Create database tables
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created")
    
    yield
    
    # Shutdown
    print("🛑 Shutting down Echoes API...")

app = FastAPI(
    title="Echoes API",
    description="AI-Powered Emotional Growth Companion API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://echoes-app.vercel.app",  # Add your production frontend URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(journal.router, prefix="/journal", tags=["Journal"])
app.include_router(roleplay.router, prefix="/roleplay", tags=["Roleplay"])
app.include_router(growth.router, prefix="/growth", tags=["Growth"])
app.include_router(crisis.router, prefix="/crisis", tags=["Crisis"])

@app.get("/")
async def root():
    return {
        "message": "🌱 Echoes API - AI-Powered Emotional Growth Companion",
        "version": "1.0.0",
        "status": "healthy"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": "2024-01-01T00:00:00Z"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
