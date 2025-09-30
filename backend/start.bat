@echo off
echo Starting MESMTF Backend Server...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is available
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: npm is not available
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo Error: Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Copy environment file if it doesn't exist
if not exist ".env" (
    if exist "config.env" (
        copy config.env .env
        echo Environment file created from config.env
    )
)

echo.
echo Starting server...
echo Server will be available at: http://localhost:3000
echo API Base URL: http://localhost:3000/api
echo.
echo Press Ctrl+C to stop the server
echo.

REM Start the server
npm start

pause
