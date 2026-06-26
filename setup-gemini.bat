@echo off
REM Tomatify Gemini AI Setup Script
REM This script installs dependencies and prepares the Gemini AI feature

echo.
echo ============================================
echo Tomatify - Gemini AI Setup Script
echo ============================================
echo.

REM Check if running from correct directory
if not exist "backend\app.py" (
    echo Error: Please run this script from the Tomatify root directory
    echo Expected structure: \backend\app.py should exist
    pause
    exit /b 1
)

echo [1/4] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)
echo OK: Python is installed
echo.

echo [2/4] Navigating to backend directory...
cd backend
echo OK: In backend directory
echo.

echo [3/4] Installing Python dependencies...
echo Installing packages from requirements.txt...
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install dependencies
    cd ..
    pause
    exit /b 1
)
echo OK: All dependencies installed
echo.

echo [4/4] Verifying Gemini module...
python -c "import google.generativeai as genai; print('OK: google-generativeai is installed')"
if errorlevel 1 (
    echo Error: Failed to verify Gemini module
    cd ..
    pause
    exit /b 1
)
echo.

echo ============================================
echo Setup Complete!
echo ============================================
echo.
echo Next steps:
echo 1. Get your Google API key from https://aistudio.google.com/app/apikeys
echo 2. Start the backend with: python app.py
echo 3. Open http://localhost:3000 in your browser
echo 4. Go to Settings and enter your Gemini API key
echo 5. Upload a tomato leaf image to test
echo.
echo For detailed setup instructions, see: ..\GEMINI_SETUP.md
echo.

cd ..
pause
