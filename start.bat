@echo off
setlocal
cd /d "%~dp0"

echo === ATS CV Builder ===
echo.

if not exist "backend\.env" (
  echo [INFO] Salin backend\.env.example ke backend\.env dan isi API key OpenAI atau Anthropic.
  copy "backend\.env.example" "backend\.env" >nul 2>&1
)

cd backend
if not exist ".venv" (
  echo Membuat virtual environment...
  "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" -m venv .venv 2>nul
  if errorlevel 1 py -3 -m venv .venv 2>nul
  if errorlevel 1 python -m venv .venv
)
call .venv\Scripts\activate.bat
python -m pip install -r requirements.txt -q
if errorlevel 1 (
  echo Python tidak ditemukan. Install Python 3.11+ dari https://www.python.org/downloads/
  pause
  exit /b 1
)
playwright install chromium

start "ATS CV API" cmd /k "python run.py"
cd ..\frontend
if not exist "node_modules" (
  call npm install
)
call npm run build
cd ..
echo.
echo Buka http://127.0.0.1:8788 setelah backend siap.
echo Tekan Ctrl+C di jendela API untuk stop.
pause
