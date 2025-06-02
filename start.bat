@echo off
echo Starting Job Portal Application with MongoDB...
echo.

echo Checking if MongoDB is running...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo ✓ MongoDB is running
) else (
    echo ⚠ MongoDB is not running. Please start MongoDB first:
    echo   - If installed locally: Start MongoDB service
    echo   - If using MongoDB Atlas: Ensure connection string is correct
    echo.
    echo Press any key to continue anyway...
    pause
)
echo.

echo Installing backend dependencies...
cd backend
pip install -r requirements.txt
echo.

echo Setting up database and checking connection...
python setup.py
echo.

echo Starting backend server...
start "Backend Server" cmd /k "python app.py"
echo Backend server starting on http://localhost:5000
echo.

echo Starting frontend server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
echo Frontend server starting on http://localhost:5173
echo.

echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo IMPORTANT: Make sure you have:
echo 1. MongoDB running (local or Atlas)
echo 2. Created .env file with your API keys
echo 3. Gemini API key configured
echo.
echo Press any key to exit...
pause