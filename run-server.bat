@echo off
cd /d "%~dp0backend"
call .venv\Scripts\activate.bat
echo ATS CV Builder — http://127.0.0.1:8788
python run.py
