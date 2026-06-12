# ATS CV Builder

Tool lokal untuk membuat CV **ATS-friendly** dengan **layout persis** template referensi Anda (Galuh Rama Ismaya — AI Engineer & Automation Specialist).

## Fitur

- Upload banyak PDF (CV lama, export LinkedIn, dokumen profil lain)
- Ekstraksi teks otomatis + AI menyusun ulang isi CV
- Pilih / ketik **fokus karir** (AI Engineer, Automation, dll.)
- Optimasi ATS: keyword, action verbs, kuantifikasi, format aman parser
- Preview & **download PDF** dengan desain sama template referensi
- Skor ATS + tips perbaikan (Bahasa Indonesia)

## Persyaratan

- Python 3.11+
- Node.js 18+
- API key **OpenAI** (`OPENAI_API_KEY`) **atau** **Anthropic** (`ANTHROPIC_API_KEY`)

## Setup cepat (Windows)

1. Salin environment:

   ```text
   copy backend\.env.example backend\.env
   ```

2. Edit `backend\.env` — isi minimal salah satu:

   ```env
   OPENAI_API_KEY=sk-...
   ```

3. Jalankan:

   ```text
   start.bat
   ```

4. Buka browser: **http://127.0.0.1:8788**

## Setup manual

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium
copy .env.example .env
# edit .env
python run.py
```

### Frontend (development)

```bash
cd frontend
npm install
npm run dev
```

Proxy Vite ke API: http://localhost:5173

### Build production (disajikan oleh FastAPI)

```bash
cd frontend
npm run build
```

Lalu jalankan backend — static files dari `frontend/dist`.

## Cara pakai

1. Upload PDF profil Anda (boleh lebih dari satu).
2. Pilih fokus karir atau ketik sendiri (mis. `LLM Engineer`).
3. Atur opsi ATS & instruksi tambahan (opsional).
4. Klik **Generate CV ATS-Friendly**.
5. Review preview → **Download PDF** atau **Perkuat ATS** untuk iterasi.

## Template referensi

Struktur mengikuti file:

`Galuh Rama Ismaya - AI Engineer & Automation Specialist.pdf`

Section: Professional Summary, Skills (•), Professional Experience, Strategic Projects, Academic Record, Honors & Certifications, Languages.

## Troubleshooting

| Masalah | Solusi |
|--------|--------|
| `ai_configured: false` | Isi `backend/.env` dengan API key valid |
| PDF export gagal | Jalankan `playwright install chromium` di venv backend |
| PDF upload kosong | Pastikan PDF berisi teks (bukan scan gambar saja) |

## Privasi

Semua pemrosesan berjalan **lokal di komputer Anda**. PDF tidak di-upload ke server pihak ketiga selain API AI yang Anda konfigurasi (OpenAI/Anthropic).
