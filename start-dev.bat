@echo off
REM Start Development Server - E-commerce Marketplace
REM This script installs dependencies and starts the development server

echo.
echo ====================================
echo E-Commerce Marketplace - Dev Server
echo ====================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js is installed
echo.

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not installed or not in PATH
    echo Please reinstall Node.js
    pause
    exit /b 1
)

echo ✓ npm is installed
echo.

REM Check if .env exists
if not exist .env (
    echo WARNING: .env file not found!
    echo Creating .env from .env.example...
    copy .env.example .env
    echo Please edit .env with your API keys
    pause
)

echo.
echo Checking dependencies...

REM Check if node_modules exists
if not exist node_modules (
    echo Installing dependencies... (this may take a few minutes)
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo ✓ Dependencies ready
echo.

echo Starting development server...
echo.
echo Server will be available at: http://localhost:5000
echo API Documentation: http://localhost:5000/api/docs
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause
