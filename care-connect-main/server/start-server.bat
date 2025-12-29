@echo off
echo Checking if port 3000 is in use...
netstat -ano | findstr :3000 >nul
if %errorlevel% == 0 (
    echo Port 3000 is in use. Killing processes...
    node kill-port.js
    timeout /t 2 /nobreak >nul
)
echo Starting server...
node --watch server.js

