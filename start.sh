#!/bin/bash

# Echoes Application Startup Script

echo "🌱 Starting Echoes - AI-Powered Emotional Growth Companion"
echo "=========================================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start database
echo "📊 Starting PostgreSQL database..."
docker-compose up db -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Check if database is ready
until docker-compose exec db pg_isready -U echoes_user -d echoes > /dev/null 2>&1; do
    echo "⏳ Waiting for database..."
    sleep 2
done

echo "✅ Database is ready!"

# Start backend
echo "🚀 Starting backend server..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "📦 Installing backend dependencies..."
pip install -r requirements.txt

# Create demo data
echo "🎭 Creating demo data..."
python demo_data.py

# Start backend server in background
echo "🚀 Starting backend server on port 8000..."
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Go back to root directory
cd ..

# Start frontend
echo "🎨 Starting frontend server..."
cd frontend

# Install dependencies
echo "📦 Installing frontend dependencies..."
npm install

# Start frontend server
echo "🚀 Starting frontend server on port 3000..."
npm start &
FRONTEND_PID=$!

# Go back to root directory
cd ..

echo ""
echo "🎉 Echoes is starting up!"
echo "========================="
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo ""
echo "Demo credentials:"
echo "- Guest mode: Click 'Continue as Guest'"
echo "- Demo user: demo@echoes.app (if you created an account)"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping Echoes services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    docker-compose down
    echo "✅ All services stopped."
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for user to stop
wait
