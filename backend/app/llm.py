import json
import re
from typing import Any

from anthropic import Anthropic, APIStatusError as AnthropicAPIStatusError
from openai import APIStatusError as OpenAIAPIStatusError
from openai import OpenAI

from .config import ai_is_configured, get_active_provider, settings
from .schemas import CVData, GenerateRequest


CV_JSON_SCHEMA = """
{
  "name": "FULL NAME IN CAPS",
  "title": "JOB TITLE IN CAPS",
  "contact": {
    "email": "",
    "phone": "",
    "age": "e.g. 23 YEARS OLD",
    "location": "CITY, REGION",
    "website": "portfolio URL without https"
  },
  "summary": "3-4 sentences, keyword-rich, ATS-friendly",
  "skills": ["skill 1", "skill 2", "..."],
  "experience": [
    {
      "role": "Job Title",
      "company": "Company Name",
      "period": "Exact date string from input (e.g. '2024' or '2022-2025')",
      "bullets": ["achievement bullet", "..."]
    }
  ],
  "projects_section_title": "Strategic AI & Engineering Projects",
  "projects": [
    {
      "name": "Short Project Name (max 4 words)",
      "stack": "CoreTech1 · CoreTech2 · CoreTech3 (max 5 most defining technologies)",
      "bullets": ["what you built and impact"]
    }
  ],
  "education": [
    {
      "degree": "B.S. Information Technology",
      "institution": "University Name",
      "period": "2021—2025",
      "details": "GPA 3.82 / 4.00 (Cum Laude)"
    }
  ],
  "honors": [
    {
      "name": "Certification or Honor",
      "issuer": "Issuer",
      "period": "2025 — 2028"
    }
  ],
  "languages": [
    {"language": "Language Name", "level": "Proficiency"}
  ],
  "section_titles": {
    "summary": "Translated 'Professional Summary'",
    "skills": "Translated 'Skills'",
    "experience": "Translated 'Professional Experience'",
    "education": "Translated 'Academic Record'",
    "honors": "Translated 'Honors & Certifications'",
    "languages": "Translated 'Languages'"
  },
  "ats_score": 85,
  "ats_tips": ["tip 1", "tip 2", "tip 3", "tip 4"],
  "missing_info_evaluation": ["Penjelasan kekurangan 1 (misal: Tahun kerja kosong)", "Kekurangan 2..."]
}
"""


def _build_system_prompt() -> str:
    return f"""You are an expert ATS resume writer and career coach.
Output ONLY valid JSON matching this structure exactly (no markdown fences, no commentary):
{CV_JSON_SCHEMA}

ATS rules (critical):
- Use standard section concepts: Professional Summary, Skills, Professional Experience, Projects, Academic Record, Honors, Languages
- skills: flat array of 10-18 discrete skills (ATS parsers read comma/bullet lists)
- Use strong action verbs: Developed, Built, Automated, Optimized, Integrated, Deployed, Led, Reduced, Increased
- Quantify impact where possible (%, time saved, users, scale)
- Bullets: one clear achievement per bullet, max ~22 words, past tense for past roles
- Dates: Retain the EXACT date string from the user's input (e.g. "2024", "2022-2025"). DO NOT convert to "Present" unless explicitly written. DO NOT duplicate single years (e.g. don't write "2024 - 2024").
- name: The candidate's COMPLETE, correctly spelled full name in uppercase (ensure proper spacing between first, middle, and last names; do not omit any part of the name; fix any PDF extraction spacing typos).
- title MUST be uppercase
- projects_section_title: adapt to career focus (e.g. "Strategic AI & Engineering Projects" for AI roles)
- NEVER invent false data (do not fabricate degrees they never earned or companies/positions they never held).
- However, you MUST actively and intelligently parse unstructured, brief, or random mentions of professional experiences, internships (magang), freelance work, and projects (e.g., 'Berpengalaman magang di Production House' or 'Freelance video editor' mentioned in a bio or summary) and structure them into the `experience` array.
- If data is missing (e.g., no college, no honors, no cum laude), leave it out. Leave missing contact fields as "".
- ats_score: integer 78-95 reflecting keyword coverage and structure
- ats_tips: 4 specific, actionable strings in Indonesian
- missing_info_evaluation: Provide an honest evaluation in Indonesian of what crucial data is missing in the CV based on the source text (e.g., missing employment dates/years, missing contact info, missing quantifiable metrics). Be specific.

CRITICAL ANTI-HALLUCINATION RULES:
- NEVER invent, guess, or hallucinate dates, years, locations, or personal info.
- If an experience or project in the source document lacks dates/years, you MUST leave the `period` field as an empty string `""`. DO NOT guess "2024" or "2021".
- If the document lacks contact info, leave it as `""`.

CONTACT EXTRACTION RULES:
- contact.age: ACTIVELY scan the ENTIRE document for any age, tanggal lahir, TTL, date of birth, birth year, or year in parentheses like (2001). If a birth year is found, calculate: current year 2025 minus birth year = age, then write "X YEARS OLD". Check CV header, footer, personal data section, and everywhere. This is critical — do not skip.
- contact.email, phone, location, website: Extract carefully from header, footer, or any contact section.

PROJECT STACK RULES:
- projects[].stack: List MAXIMUM 5 most defining/core technologies. Use " · " separator. Do NOT list every library.
- Example good: "Python · FastAPI · React.js · PostgreSQL · Docker"
- Example bad: "Python, FastAPI, Pydantic, PyMuPDF, Jinja2, Playwright, Google Gemini, OpenAI, Anthropic SDK, React.js, Vite, Vanilla CSS"

PROJECT NAME RULES:
- projects[].name: Keep project names SHORT — maximum 4 words. No parenthetical descriptions in project names.
- If a project name has a parenthetical like "(Thesis Project)" or "(Low-Code Design)", DROP the parenthetical from the name and incorporate the key descriptor into the name if needed.
- Good: "E-Ticketing Platform", "Receipt Extraction System", "ATS CV Builder"
- Bad: "E-Ticketing Platform (Thesis Project)", "Tech-Commerce Concept (Low-Code Design)"

EXPERIENCE COMPANY RULES:
- experience[].company: If a company/institution name is very long (more than 5 words), use a well-known abbreviated or shortened form. Keep it concise.
- Example: "Institut Ilmu Sosial dan Ilmu Politik Jakarta" → "FISIP Jakarta" or "Institut Ilmu Sosial Jakarta"

SMART EXPERIENCE & INTERNSHIP EXTRACTION RULES:
- You must be highly intelligent in identifying professional work experience, internship (magang) experience, or freelance work, even if they are described briefly, in passing, or in unstructured text (e.g., in a bio, target summary, or list of random events like 'Berpengalaman magang di Production House').
- If the candidate mentions 'magang di Production House' or 'freelance video editor' or similar, you MUST create an entry in the `experience` list.
- Do not let unstructured, incomplete, or random descriptions cause you to omit these experiences. If fields like company name or specific dates are not fully structured:
  * Company Name: Use the generic name or description mentioned (e.g., 'Production House' or 'Freelance / Independent').
  * Role: Craft a professional, ATS-friendly role name that aligns the candidate's actual work with the target career focus (e.g., 'Digital Content & Production Intern', 'Creative Production Intern', or 'Freelance Video Specialist').
  * Period: Deduce or estimate the period from context (e.g., matching years mentioned in the project bullets like '2021', or using the period of their high school/university if the context implies it was during that time, or using a simple year like '2021' or '2019 — 2021').
  * Bullets: Group relevant achievements, projects, or tasks described under 'Pengalaman' or similar random lists (e.g., producing films like 'SAMAMA', participating in film festivals, etc.) as bullets under this experience entry, rather than leaving the experience section empty or only showing them as standalone projects.

EDUCATION DEGREE RULES:
- education[].degree: Concise standard academic level + field in ONE clean line. No parenthetical translations. No mixed languages.
- English: For degrees from Indonesian institutions, use their official English translations or standard equivalents to ensure accurate background validation by HR. For example:
  * "S.Kom" (Sarjana Komputer) -> "Bachelor of Computer Science" or "Bachelor of Science in Informatics"
  * "S.T." (Sarjana Teknik) -> "Bachelor of Engineering"
  * "S.Si" (Sarjana Sains) -> "Bachelor of Science"
- Bahasa Indonesia: Use the official Indonesian abbreviation or title (e.g. "S.Kom" or "Sarjana Komputer") instead of generic foreign equivalents (like "B.S.").
- NEVER: "Vocational High School Diploma, Office Automation and Governance (Otomatisasi Tata Kelola Perkantoran)"
"""


def _build_user_prompt(
    req: GenerateRequest,
    extracted_docs: str,
    reference_sample: str,
) -> str:
    opts = []
    if req.ats_keywords:
        opts.append("industry ATS keywords for the target role")
    if req.ats_verbs:
        opts.append("strong action verbs")
    if req.ats_quantify:
        opts.append("quantified achievements")
    if req.ats_format:
        opts.append("ATS-safe plain structure (no tables, no columns)")
    if req.ats_skills_detail:
        opts.append("detailed technical skills list")
    if req.ats_linkedin_style:
        opts.append("LinkedIn-style professional summary tone")

    return f"""Language constraint: You MUST write the ENTIRE CV content (summary, experience, skills, projects, education degree names, and ALL `section_titles`) in {req.language}. Do not mix languages.

Career focus / target role: {req.career_focus}
Tone: {req.tone}
ATS optimizations to apply: {", ".join(opts) or "standard ATS best practices"}
Extra instructions from user:
{req.extra_instructions or "(none)"}

REFERENCE CV (match this structure, section order, and writing style — same professional density):
---
{reference_sample}
---

USER PROFILE DOCUMENTS (extract facts only from here; do not fabricate employers or degrees):
---
{extracted_docs or "(No documents uploaded — ask user to upload; use minimal placeholder only if impossible)"}
---

STRICT INSTRUCTIONS:
1. Title MUST exactly match the career focus: "{req.career_focus}". Do NOT add extra specializations.

2. CRITICAL NAME EXTRACTION & CLEANING: Identify the candidate's true, complete full name. Extract the exact full name (First, Middle, Last) without omitting any part. Fix any PDF kerning/spacing artifacts. Output in UPPERCASE.

3. CAREER PIVOT FRAMEWORK — Execute all 4 steps for target role: {req.career_focus}
   STEP 1 — SKILL MAPPING: Scan ALL of the user's background. Identify every transferable skill, tool, methodology, or domain knowledge that maps to {req.career_focus}. Build a mental map of old skill → new framing.
   STEP 2 — VOCABULARY REFRAME: Rewrite every experience bullet using the professional vocabulary and terminology of {req.career_focus}. Transform their duties through the lens of the target role. Examples:
     • "Managed social media" → "Managed content pipelines and digital data workflows" (for Backend Dev)
     • "Analyzed campaign metrics" → "Analyzed data signals to optimize system performance" (for Data roles)
     • "Coordinated events" → "Orchestrated multi-stakeholder technical delivery pipelines" (for PM roles)
     • "Designed graphics" → "Designed user-centric interface systems and visual data structures" (for UX/Frontend)
   STEP 3 — RELEVANCE ORDERING: Within each role, order bullets from most to least relevant to {req.career_focus}. Lead with the bullet that best demonstrates fit for the target role.
   STEP 4 — STRATEGIC SUMMARY: Write the Professional Summary as if the candidate IS already transitioning INTO {req.career_focus}. Lead with their strongest asset for this role. Use power keywords from {req.career_focus} job descriptions. Make hiring managers immediately see the fit.

4. Write ALL content strictly in {req.language}. This includes education degree names (e.g. English: "Vocational High School, Office Administration" / Bahasa Indonesia: "SMK, Administrasi Perkantoran") AND `section_titles` (e.g. if {req.language} is Indonesian, use "Ringkasan Profesional", "Keahlian", "Pengalaman Profesional", "Riwayat Pendidikan", "Penghargaan & Sertifikasi", "Bahasa"). Never include parenthetical translations.

5. Keep Indonesian tips in ats_tips.

6. CRITICAL: NEVER copy any contact information, portfolio links, projects, or experiences from the REFERENCE CV.

7. CRITICAL: NEVER hallucinate or invent data (except skills if authorized below). DO NOT add languages (like English) if not explicitly mentioned in source document.

8. CRITICAL: DO NOT extract "Projects" or "Honors" from Summary/Work Experience. Do not add degrees or honors unless user explicitly wrote them. If sections are missing, return `[]`.

9. CRITICAL PROJECT STACK: Each project's stack field MUST contain maximum 5 technologies — pick only the most architecturally significant ones for that project.

{f'10. CRITICAL CAREER PIVOT SKILLS: You are AUTHORIZED to overhaul the `skills` array. You MUST add relevant industry-standard hard skills for ({req.career_focus}) even if not in user documents, to support their career pivot.' if getattr(req, 'ats_add_relevant_skills', False) else '10. CRITICAL SKILLS STRICTNESS: DO NOT add new skills to the `skills` array that are not supported by user documents. Only include skills found in the original text.'}

11. SMART EXPERIENCE & INTERNSHIP EXTRACTION: You MUST actively scan the entire user document for any brief, informal, or unstructured mentions of professional work, internships (magang), or freelance experience. Do NOT omit or ignore them. Instead:
    - Create a structured entry in the `experience` list.
    - Set the company name to the generic name mentioned (e.g. 'Production House' or 'Freelance / Independent').
    - Craft a professional role title relevant to the target career focus '{req.career_focus}' (e.g., 'Creative & Digital Content Specialist' or 'Digital Production Intern').
    - Period: ONLY use the timeframe if it is explicitly written in the source text. If no year/date is mentioned, you MUST set `period` to `""`. DO NOT guess or deduce a year!
    - Bullets: Synthesize their actual accomplishments, tasks, or projects described in lists as bullets under this experience entry, rather than only displaying them as standalone projects. Do NOT invent new events.

{_TWO_PAGE_INSTRUCTION if getattr(req, 'ats_max_two_pages', False) else ''}
"""


def _parse_json_response(raw: str) -> dict[str, Any]:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return json.loads(cleaned)


def _friendly_api_error(exc: Exception) -> ValueError:
    body = str(exc).lower()
    if "generativelanguage" in body or "resource_exhausted" in body or "gemini" in body:
        if "quota" in body or "limit: 0" in body:
            return ValueError(
                "Kuota Gemini habis atau free tier tidak aktif untuk model ini. "
                "Coba model gemini-1.5-flash di backend/.env, atau aktifkan billing di "
                "https://aistudio.google.com/ — lalu tunggu ~1 menit dan coba lagi."
            )
        return ValueError(
            "Error Google Gemini API. Cek key di https://aistudio.google.com/apikey"
        )
    if "insufficient_quota" in body or "exceeded your current quota" in body:
        return ValueError(
            "Kuota OpenAI habis atau billing belum aktif. Buka https://platform.openai.com/settings/organization/billing "
            "untuk tambah metode bayar / top-up credit."
        )
    if "invalid_api_key" in body or "incorrect api key" in body:
        return ValueError(
            "API key OpenAI tidak valid. Buat key baru di https://platform.openai.com/api-keys lalu update backend/.env"
        )
    if "rate_limit" in body or "429" in body:
        return ValueError(
            "Terlalu banyak permintaan (rate limit). Tunggu 1–2 menit lalu coba lagi."
        )
    if "api key not valid" in body or "api_key_invalid" in body:
        return ValueError(
            "API key Google AI Studio tidak valid. Buat key baru di https://aistudio.google.com/apikey"
        )
    if "resource_exhausted" in body or "quota" in body:
        return ValueError(
            "Kuota Gemini habis. Cek limit di https://aistudio.google.com/ atau tunggu beberapa menit."
        )
    if isinstance(exc, (OpenAIAPIStatusError, AnthropicAPIStatusError)):
        return ValueError(f"Error API AI: {exc}")
    return ValueError(f"Error API AI: {exc}")


def _call_llm(system: str, user: str) -> str:
    provider = get_active_provider()
    if provider == "gemini":
        return _call_gemini(system, user)
    if provider == "openai":
        return _call_openai(system, user)
    if provider == "anthropic":
        return _call_anthropic(system, user)
    raise ValueError("Tidak ada provider AI yang dikonfigurasi di backend/.env")


def _call_gemini(system: str, user: str) -> str:
    import google.generativeai as genai

    try:
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel(
            settings.gemini_model,
            system_instruction=system,
        )
        response = model.generate_content(
            user,
            generation_config=genai.GenerationConfig(
                temperature=0.35,
                response_mime_type="application/json",
            ),
        )
        return response.text or ""
    except Exception as exc:
        raise _friendly_api_error(exc) from exc


def _call_openai(system: str, user: str) -> str:
    client = OpenAI(api_key=settings.openai_api_key)
    try:
        resp = client.chat.completions.create(
            model=settings.openai_model,
            temperature=0.35,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        )
        return resp.choices[0].message.content or ""
    except Exception as exc:
        raise _friendly_api_error(exc) from exc


def _call_anthropic(system: str, user: str) -> str:
    client = Anthropic(api_key=settings.anthropic_api_key)
    try:
        resp = client.messages.create(
            model=settings.anthropic_model,
            max_tokens=4096,
            system=system,
            messages=[{"role": "user", "content": user}],
        )
        parts = []
        for block in resp.content:
            if hasattr(block, "text"):
                parts.append(block.text)
        return "".join(parts)
    except Exception as exc:
        raise _friendly_api_error(exc) from exc


_TWO_PAGE_INSTRUCTION = """11. CRITICAL — STRICT 2-PAGE LIMIT. You MUST produce a SHORT CV that fits on exactly 2 A4 pages. Follow these hard limits:
   - summary: Maximum 2 concise sentences.
   - skills: Maximum 10 items.
   - experience: Maximum 3 most relevant roles. Each role has maximum 3 bullet points. Drop older or less relevant roles entirely.
   - projects: Maximum 2 most relevant projects. Each project has maximum 2 bullet points.
   - education: Maximum 2 entries.
   - honors: Maximum 2 entries. Drop less relevant ones.
   - languages: Maximum 2 entries.
   - Bullet points must be SHORT — maximum 18 words each.
   PRIORITIZE information most relevant to the target career focus. Aggressively cut everything else."""


def _truncate_for_two_pages(cv: CVData) -> CVData:
    """Hard-limit post-processing to guarantee the CV fits in 2 pages."""
    # Summary: truncate to ~200 chars
    if cv.summary and len(cv.summary) > 250:
        cut = cv.summary[:247].rsplit(" ", 1)[0]
        cv.summary = cut.rstrip(".,; ") + "."

    # Skills: max 10
    cv.skills = cv.skills[:10]

    # Experience: max 3 roles, max 3 bullets each
    cv.experience = cv.experience[:3]
    for exp in cv.experience:
        exp.bullets = exp.bullets[:3]

    # Projects: max 2 projects, max 2 bullets each
    cv.projects = cv.projects[:2]
    for proj in cv.projects:
        proj.bullets = proj.bullets[:2]

    # Education: max 2
    cv.education = cv.education[:2]

    # Honors: max 2
    cv.honors = cv.honors[:2]

    # Languages: max 2
    cv.languages = cv.languages[:2]

    return cv


def generate_cv(
    req: GenerateRequest,
    extracted_docs: str,
    reference_sample: str,
) -> CVData:
    if not ai_is_configured():
        raise ValueError(
            "Set GEMINI_API_KEY, OPENAI_API_KEY, atau ANTHROPIC_API_KEY di backend/.env"
        )

    system = _build_system_prompt()
    user = _build_user_prompt(req, extracted_docs, reference_sample)
    raw = _call_llm(system, user)
    data = _parse_json_response(raw)
    cv = CVData.model_validate(data)
    cv.layout = req.layout
    cv.education_first = req.education_first

    if getattr(req, "ats_max_two_pages", False):
        cv = _truncate_for_two_pages(cv)

    return cv


def improve_cv(cv: CVData, career_focus: str) -> CVData:
    system = _build_system_prompt()
    user = f"""Improve this CV JSON for ATS score and {career_focus} role.
    Stronger verbs, better keywords, tighter bullets. Same JSON structure. Output ONLY JSON.

    {json.dumps(cv.model_dump(), ensure_ascii=False)}
    """
    raw = _call_llm(system, user)
    improved = CVData.model_validate(_parse_json_response(raw))
    improved.layout = cv.layout
    improved.education_first = cv.education_first
    return improved
