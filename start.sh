#!/bin/bash
set -e

# Dapatkan direktori script saat ini
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

echo "=== ATS CV Builder (Linux Setup & Run) ==="
echo

# 1. Setup .env jika belum ada
if [ ! -f "backend/.env" ]; then
  echo "[INFO] Menyalin backend/.env.example ke backend/.env..."
  cp backend/.env.example backend/.env
  echo "[WARNING] Pastikan Anda mengisi API key di backend/.env agar fitur AI dapat berjalan."
fi

# 2. Setup virtual environment backend jika belum ada
if [ ! -d "backend/.venv" ]; then
  echo "[INFO] Membuat virtual environment Python dan menginstal dependensi..."
  python3 -m venv backend/.venv
  backend/.venv/bin/pip install -r backend/requirements.txt -q
  backend/.venv/bin/playwright install chromium
fi

# 3. Setup frontend jika node_modules atau folder dist belum ada
if [ ! -d "frontend/node_modules" ] || [ ! -d "frontend/dist" ]; then
  echo "[INFO] Menginstal dependensi frontend dan melakukan build..."
  cd frontend
  npm install
  npm run build
  cd ..
fi

# 4. Jalankan backend server
echo
echo "=================================================="
echo " Aplikasi siap! Silakan buka tautan berikut:"
echo " http://127.0.0.1:8788"
echo "=================================================="
echo "Menjalankan server backend..."
cd backend
.venv/bin/python run.py

