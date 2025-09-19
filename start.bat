@echo off
echo 🌱 Starting Echoes - AI-Powered Emotional Growth Companion
echo ==========================================================

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Start database
echo 📊 Starting PostgreSQL database...
docker-compose up db -d

REM Wait for database to be ready
echo ⏳ Waiting for database to be ready...
timeout /t 10 /nobreak >nul

echo ✅ Database is ready!

REM Start backend
echo 🚀 Starting backend server...
cd backend

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
echo 📦 Installing backend dependencies...
pip install -r requirements.txt

REM Create demo data
echo 🎭 Creating demo data...
python demo_data.py

REM Start backend server
echo 🚀 Starting backend server on port 8000...
start "Echoes Backend" cmd /k "uvicorn main:app --reload --port 8000"

REM Go back to root directory
cd ..

REM Start frontend
echo 🎨 Starting frontend server...
cd frontend

REM Install dependencies
echo 📦 Installing frontend dependencies...
npm install

REM Start frontend server
echo 🚀 Starting frontend server on port 3000...
start "Echoes Frontend" cmd /k "npm start"

REM Go back to root directory
cd ..

echo.
echo 🎉 Echoes is starting up!
echo =========================
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
echo Demo credentials:
echo - Guest mode: Click 'Continue as Guest'
echo - Demo user: demo@echoes.app (if you created an account)
echo.
echo Press any key to stop all services
pause >nul

REM Stop services
echo 🛑 Stopping Echoes services...
docker-compose down
echo ✅ All services stopped.
