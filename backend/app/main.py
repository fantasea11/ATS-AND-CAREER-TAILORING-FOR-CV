from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from .config import ai_is_configured, get_active_provider, settings
from .llm import generate_cv, improve_cv
from .pdf_extract import extract_text_from_pdf
from .pdf_export import html_to_pdf_bytes
from .reference_cv import REFERENCE_CV_TEXT
from pydantic import BaseModel

from .schemas import CVData, GenerateRequest, GenerateResponse
from .template_renderer import render_cv_html

app = FastAPI(title="ATS CV Builder", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "ai_configured": ai_is_configured(),
        "provider": get_active_provider(),
    }


@app.post("/api/generate", response_model=GenerateResponse)
async def api_generate(
    career_focus: str = Form(...),
    layout: str = Form("original"),
    education_first: bool = Form(False),
    language: str = Form("English"),
    tone: str = Form("Professional"),
    extra_instructions: str = Form(""),
    ats_keywords: bool = Form(True),
    ats_verbs: bool = Form(True),
    ats_quantify: bool = Form(True),
    ats_format: bool = Form(True),
    ats_skills_detail: bool = Form(True),
    ats_linkedin_style: bool = Form(False),
    ats_add_relevant_skills: bool = Form(False),
    ats_max_two_pages: bool = Form(False),
    contact_email: str = Form(""),
    contact_phone: str = Form(""),
    contact_age: str = Form(""),
    contact_location: str = Form(""),
    contact_website: str = Form(""),
    files: list[UploadFile] = File(default=[]),
):
    req = GenerateRequest(
        career_focus=career_focus.strip(),
        layout=layout.strip(),
        education_first=education_first,
        language=language,
        tone=tone,
        extra_instructions=extra_instructions,
        ats_keywords=ats_keywords,
        ats_verbs=ats_verbs,
        ats_quantify=ats_quantify,
        ats_format=ats_format,
        ats_skills_detail=ats_skills_detail,
        ats_linkedin_style=ats_linkedin_style,
        ats_add_relevant_skills=ats_add_relevant_skills,
        ats_max_two_pages=ats_max_two_pages,
        contact_email=contact_email.strip(),
        contact_phone=contact_phone.strip(),
        contact_age=contact_age.strip(),
        contact_location=contact_location.strip(),
        contact_website=contact_website.strip(),
    )

    if not req.career_focus:
        raise HTTPException(400, "career_focus wajib diisi")

    extracted_parts: list[str] = []
    for f in files[:10]:
        raw = await f.read()
        if not raw:
            continue
        name = f.filename or "document"
        if name.lower().endswith(".pdf") or (f.content_type or "").endswith("pdf"):
            text = extract_text_from_pdf(raw)
        else:
            try:
                text = raw.decode("utf-8", errors="ignore")
            except Exception:
                text = ""
        extracted_parts.append(f"--- {name} ---\n{text.strip()}")

    extracted = "\n\n".join(extracted_parts)

    try:
        cv = generate_cv(req, extracted, REFERENCE_CV_TEXT)
        if req.contact_email:
            cv.contact.email = req.contact_email
        if req.contact_phone:
            cv.contact.phone = req.contact_phone
        if req.contact_age:
            cv.contact.age = req.contact_age
        if req.contact_location:
            cv.contact.location = req.contact_location
        if req.contact_website:
            cv.contact.website = req.contact_website
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    except Exception as exc:
        raise HTTPException(500, f"Gagal generate CV: {exc}") from exc

    preview = extracted[:4000] if extracted else ""
    return GenerateResponse(cv=cv, extracted_preview=preview)


class ImproveBody(BaseModel):
    career_focus: str = ""
    cv: CVData


@app.post("/api/improve")
async def api_improve(payload: ImproveBody):
    career_focus = payload.career_focus.strip()
    try:
        improved = improve_cv(payload.cv, career_focus or payload.cv.title)
        return {"cv": improved}
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    except Exception as exc:
        raise HTTPException(500, f"Gagal improve: {exc}") from exc


@app.post("/api/preview")
async def api_preview(cv: CVData):
    html = render_cv_html(cv)
    return HTMLResponse(html)


@app.post("/api/pdf")
async def api_pdf(cv: CVData):
    html = render_cv_html(cv)
    try:
        pdf_bytes = await html_to_pdf_bytes(html)
    except Exception as exc:
        raise HTTPException(
            500,
            "PDF export gagal. Jalankan: playwright install chromium — " + str(exc),
        ) from exc
    safe_name = (cv.name or "cv").replace(" ", "_")[:60]
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}_ATS.pdf"'},
    )


@app.post("/api/update")
async def api_update(cv: CVData):
    return {"cv": cv}


if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")


@app.get("/")
def root():
    if FRONTEND_DIST.exists():
        return HTMLResponse((FRONTEND_DIST / "index.html").read_text(encoding="utf-8"))
    return JSONResponse(
        {
            "message": "ATS CV Builder API running. Build frontend: cd frontend && npm install && npm run build",
            "health": "/api/health",
        }
    )
