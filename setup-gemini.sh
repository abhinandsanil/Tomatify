#!/bin/bash

# Tomatify Gemini AI Setup Script
# This script installs dependencies and prepares the Gemini AI feature

echo ""
echo "============================================"
echo "Tomatify - Gemini AI Setup Script"
echo "============================================"
echo ""

# Check if running from correct directory
if [ ! -f "backend/app.py" ]; then
    echo "Error: Please run this script from the Tomatify root directory"
    echo "Expected structure: ./backend/app.py should exist"
    exit 1
fi

echo "[1/4] Checking Python installation..."
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    echo "Please install Python 3.8+ from https://www.python.org/"
    exit 1
fi
python3 --version
echo "OK: Python is installed"
echo ""

echo "[2/4] Navigating to backend directory..."
cd backend || exit 1
echo "OK: In backend directory"
echo ""

echo "[3/4] Installing Python dependencies..."
echo "Installing packages from requirements.txt..."
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    cd ..
    exit 1
fi
echo "OK: All dependencies installed"
echo ""

echo "[4/4] Verifying Gemini module..."
python3 -c "import google.generativeai as genai; print('OK: google-generativeai is installed')"
if [ $? -ne 0 ]; then
    echo "Error: Failed to verify Gemini module"
    cd ..
    exit 1
fi
echo ""

echo "============================================"
echo "Setup Complete!"
echo "============================================"
echo ""
echo "Next steps:"
echo "1. Get your Google API key from https://aistudio.google.com/app/apikeys"
echo "2. Start the backend with: python3 app.py"
echo "3. Open http://localhost:3000 in your browser"
echo "4. Go to Settings and enter your Gemini API key"
echo "5. Upload a tomato leaf image to test"
echo ""
echo "For detailed setup instructions, see: ../GEMINI_SETUP.md"
echo ""

cd ..
