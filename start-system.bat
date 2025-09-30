@echo off
echo Starting MESMTF Complete System...
echo.
echo This will start both backend and frontend servers.
echo Make sure you have Node.js and npm installed.
echo.
echo Database Configuration:
echo - Database: nust_hackathon
echo - Password: Mysql344$
echo - Host: localhost
echo - Port: 3306
echo.
echo Starting Backend Server...
start "MESMTF Backend" cmd /k "cd backend && npm install && npm run dev"
echo.
echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak > nul
echo.
echo Starting Frontend Server...
start "MESMTF Frontend" cmd /k "cd frontend && npm install && npm start"
echo.
echo System is starting up...
echo Backend will be available at: http://localhost:3000
echo Frontend will be available at: http://localhost:4200
echo.
echo Demo Accounts:
echo - Admin: admin@mesmtf.com / password
echo - Doctor: doctor@mesmtf.com / password
echo - Patient: patient@mesmtf.com / password
echo.
pause
