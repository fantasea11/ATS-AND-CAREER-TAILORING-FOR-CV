import { useCallback, useEffect, useRef, useState } from "react";
import CVPreview from "./CVPreview.jsx";

const CAREER_FOCUSES = [
  "AI Engineer",
  "Automation Specialist",
  "Full Stack Developer",
  "Data Engineer",
  "DevOps Engineer",
  "Backend Developer",
  "ML Engineer",
  "LLM Engineer",
];

const TONES = ["Professional", "Technical", "Results-Oriented", "Concise"];

// TRANSLATIONS
const T = {
  id: {
    heroBadge: "ATS-Optimized · Template Galuh Rama",
    heroTitle: "CV Builder & Optimizer",
    heroDesc: "Upload PDF profil (CV lama, LinkedIn, dll), pilih fokus karir — AI generate CV dengan desain persis template referensi Anda.",
    missingKey: "⚠ Backend belum punya API key. Isi GEMINI_API_KEY (Google AI Studio) di backend/.env.",
    step1Title: "1 — Upload dokumen profil",
    dropText: "📄 Klik atau seret file PDF ke sini",
    dropSub: "CV lama, LinkedIn PDF export, portfolio — maks. 10 file",
    step2Title: "2 — Fokus karir",
    customFocusPlaceholder: "Fokus lain, misal: Platform Engineer...",
    addBtn: "Tambah",
    step3Title: "3 — Bahasa, Gaya & optimasi ATS",
    optLayout: "Pilih Template / Layout",
    layoutOriginal: "Original (Galuh Rama)",
    layoutHarvard: "Harvard (Klasik / Akademik)",
    optKeywords: "Keyword industri otomatis",
    optVerbs: "Action verbs kuat",
    optQuantify: "Kuantifikasi pencapaian",
    optFormat: "Format ATS-safe",
    optSkillsDetail: "Strukturkan detail skill secara padat",
    optLinkedin: "Gaya penulisan santai namun profesional (LinkedIn)",
    optPivot: "Izinkan AI merombak & menambah skill baru (Cocok untuk Pindah Karir/Career Pivot)",
    optEduFirst: "Letakkan Pendidikan di atas (setelah Ringkasan)",
    opt2Pages: "Ringkas maks 2 halaman (Prioritaskan info relevan)",
    step4Title: "4 — Info Kontak Manual (Opsional)",
    contactDesc: "Jika diisi, prioritas data ini lebih tinggi dari ekstraksi AI. Biarkan kosong agar AI ekstrak otomatis.",
    emailPlace: "Email...",
    phonePlace: "Nomor Telepon...",
    agePlace: "Umur (misal: 23 YEARS OLD)...",
    locPlace: "Lokasi (misal: DEPOK, WEST JAVA)...",
    webPlace: "Link Portfolio / Website...",
    step5Title: "5 — Instruksi tambahan (opsional)",
    extraPlace: "Contoh: Tonjolkan n8n & automation. Target role remote AI Engineer. Jangan ubah tanggal kerja di UniPin...",
    btnGenerate: "✦ Generate CV ATS-Friendly",
    errFocus: "Pilih atau ketik fokus karir dulu.",
    errKey: "API key belum diset. Isi OPENAI_API_KEY atau ANTHROPIC_API_KEY di backend/.env",
    scoreTitle: "ATS Compatibility Score",
    btnImprove: "↺ Perkuat ATS",
    btnDownload: "⬇ Download PDF",
    btnNew: "← Baru",
    loadingMsg: "Menyusun CV ATS untuk",
    loadingSub: "layout sama seperti template referensi Anda.",
    steps: [
      "Membaca dokumen profil...",
      "Mengekstrak informasi penting...",
      "Menyusun struktur CV...",
      "Mengoptimasi keyword ATS...",
      "Menyempurnakan bahasa...",
      "Finalisasi CV...",
    ],
    evalTitle: "Kekurangan Hasil Generate (Untuk Perbaikan):"
  },
  en: {
    heroBadge: "ATS-Optimized · Galuh Rama Template",
    heroTitle: "CV Builder & Optimizer",
    heroDesc: "Upload your profile PDF (old CV, LinkedIn, etc.), choose a career focus — AI generates a tailored CV matching the reference design.",
    missingKey: "⚠ Backend has no API key. Set GEMINI_API_KEY (Google AI Studio) in backend/.env.",
    step1Title: "1 — Upload profile documents",
    dropText: "📄 Click or drag PDF files here",
    dropSub: "Old CV, LinkedIn PDF export, portfolio — max 10 files",
    step2Title: "2 — Career focus",
    customFocusPlaceholder: "Other focus, e.g. Platform Engineer...",
    addBtn: "Add",
    step3Title: "3 — Language, Tone & ATS optimization",
    optLayout: "Choose Template / Layout",
    layoutOriginal: "Original (Galuh Rama)",
    layoutHarvard: "Harvard (Classic / Academic)",
    optKeywords: "Automated industry keywords",
    optVerbs: "Strong action verbs",
    optQuantify: "Quantified achievements",
    optFormat: "ATS-safe format",
    optSkillsDetail: "Structurally dense skills detail",
    optLinkedin: "Relaxed yet professional tone (LinkedIn style)",
    optPivot: "Allow AI to overhaul & add new skills (Ideal for Career Pivot)",
    optEduFirst: "Place Education at the top (after Summary)",
    opt2Pages: "Summarize to max 2 pages (Prioritize relevant info)",
    step4Title: "4 — Manual Contact Info (Optional)",
    contactDesc: "If filled, this data overrides AI extraction. Leave blank for automatic extraction.",
    emailPlace: "Email...",
    phonePlace: "Phone Number...",
    agePlace: "Age (e.g. 23 YEARS OLD)...",
    locPlace: "Location (e.g. NEW YORK, NY)...",
    webPlace: "Portfolio / Website Link...",
    step5Title: "5 — Extra instructions (Optional)",
    extraPlace: "Example: Highlight n8n & automation. Target role remote AI Engineer. Do not change work dates for UniPin...",
    btnGenerate: "✦ Generate ATS-Friendly CV",
    errFocus: "Please choose or type a career focus first.",
    errKey: "API key is not set. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in backend/.env",
    scoreTitle: "ATS Compatibility Score",
    btnImprove: "↺ Improve ATS",
    btnDownload: "⬇ Download PDF",
    btnNew: "← New",
    loadingMsg: "Crafting ATS CV for",
    loadingSub: "layout exactly like your reference template.",
    steps: [
      "Reading profile documents...",
      "Extracting key information...",
      "Structuring CV...",
      "Optimizing ATS keywords...",
      "Refining language...",
      "Finalizing CV...",
    ],
    evalTitle: "Missing Information (For Improvement):"
  }
};

export default function App() {
  const [uiLang, setUiLang] = useState("id");
  const t = T[uiLang];

  const [files, setFiles] = useState([]);
  const [focus, setFocus] = useState("");
  const [customFocus, setCustomFocus] = useState("");
  const [customFocuses, setCustomFocuses] = useState([]);
  const [tone, setTone] = useState("Professional");
  const [language, setLanguage] = useState("English");
  const [layout, setLayout] = useState("original");
  const [opts, setOpts] = useState({
    ats_keywords: true,
    ats_verbs: true,
    ats_quantify: true,
    ats_format: true,
    ats_skills_detail: true,
    ats_linkedin_style: false,
    ats_add_relevant_skills: false,
    ats_max_two_pages: false,
    education_first: false,
  });
  const [extra, setExtra] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAge, setContactAge] = useState("");
  const [contactLocation, setContactLocation] = useState("");
  const [contactWebsite, setContactWebsite] = useState("");
  const [phase, setPhase] = useState("form");
  const [stepIdx, setStepIdx] = useState(0);
  const [cvData, setCvData] = useState(null);
  const [error, setError] = useState("");
  const [aiOk, setAiOk] = useState(null);
  const [isDrag, setIsDrag] = useState(false);
  const fileRef = useRef();
  const stepTimer = useRef();

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setAiOk(d.ai_configured))
      .catch(() => setAiOk(false));
  }, []);

  const renderGlow = () => (
    <div className="bg-glow" aria-hidden="true" />
  );

  const allFocuses = [...CAREER_FOCUSES, ...customFocuses];

  const handleFiles = useCallback((incoming) => {
    const arr = Array.from(incoming).filter(
      (f) => !files.find((x) => x.name === f.name && x.size === f.size)
    );
    setFiles((prev) => [...prev, ...arr].slice(0, 10));
  }, [files]);

  const addCustom = () => {
    const v = customFocus.trim();
    if (!v) return;
    setCustomFocuses((prev) => [...prev, v]);
    setFocus(v);
    setCustomFocus("");
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append("career_focus", focus);
    fd.append("layout", layout);
    fd.append("language", language);
    fd.append("tone", tone);
    fd.append("extra_instructions", extra);
    fd.append("contact_email", contactEmail);
    fd.append("contact_phone", contactPhone);
    fd.append("contact_age", contactAge);
    fd.append("contact_location", contactLocation);
    fd.append("contact_website", contactWebsite);
    Object.entries(opts).forEach(([k, v]) => fd.append(k, String(v)));
    files.forEach((f) => fd.append("files", f));
    return fd;
  };

  const startLoading = () => {
    setPhase("loading");
    setStepIdx(0);
    stepTimer.current = setInterval(() => {
      setStepIdx((p) => Math.min(p + 1, t.steps.length - 1));
    }, 1600);
  };

  const stopLoading = () => clearInterval(stepTimer.current);

  const generate = async () => {
    if (!focus) {
      setError(t.errFocus);
      return;
    }
    if (aiOk === false) {
      setError(t.errKey);
      return;
    }
    setError("");
    startLoading();
    try {
      const res = await fetch("/api/generate", { method: "POST", body: buildFormData() });
      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.detail)
          ? data.detail.map((d) => d.msg || JSON.stringify(d)).join("; ")
          : data.detail || "Generate gagal";
        throw new Error(msg);
      }
      stopLoading();
      setCvData(data.cv);
      setPhase("result");
    } catch (e) {
      stopLoading();
      setError(e.message);
      setPhase("form");
    }
  };

  const improve = async () => {
    startLoading();
    try {
      const res = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv: cvData, career_focus: focus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Improve gagal");
      stopLoading();
      setCvData(data.cv);
      setPhase("result");
    } catch (e) {
      stopLoading();
      setError(e.message);
    }
  };

  const downloadPdf = async () => {
    try {
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cvData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Export PDF gagal");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(cvData.name || "CV").replace(/\s+/g, "_")}_ATS.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    }
  };

  const reset = () => {
    setPhase("form");
    setCvData(null);
    setFiles([]);
    setFocus("");
    setError("");
  };

  if (phase === "loading") {
    return (
      <>
        {renderGlow()}
        <main className="app loading">
          <section className="spinner" aria-hidden="true" />
          <p>{t.steps[stepIdx]}</p>
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            {t.loadingMsg} <strong>{focus}</strong> — {t.loadingSub}
          </p>
        </main>
      </>
    );
  }

  return (
    <>
      {renderGlow()}
      <main className="app">
        <div className="lang-toggle">
          <button className={uiLang === "id" ? "active" : ""} onClick={() => setUiLang("id")}>ID</button>
          <button className={uiLang === "en" ? "active" : ""} onClick={() => setUiLang("en")}>EN</button>
        </div>
        <header className="hero">
          <span className="badge">{t.heroBadge}</span>
          <h1>CV Builder & <span className="text-gradient">Optimizer</span></h1>
          <p>{t.heroDesc}</p>
          {aiOk === false && (
            <p style={{ color: "var(--danger)", marginTop: "0.5rem", fontSize: "0.85rem" }}>
              {t.missingKey}
            </p>
          )}
        </header>

      {error && <p className="error">⚠ {error}</p>}

      <section className={`layout ${phase === "result" ? "has-result" : ""}`}>
        {phase === "form" && (
          <section className="form-col">
            <FormCard title={t.step1Title}>
              <section
                className={`dropzone ${isDrag ? "drag" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDrag(true);
                }}
                onDragLeave={() => setIsDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDrag(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => fileRef.current?.click()}
              >
                <p>{t.dropText}</p>
                <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{t.dropSub}</p>
              </section>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.txt,.md"
                multiple
                hidden
                onChange={(e) => handleFiles(e.target.files)}
              />
              {files.length > 0 && (
                <ul className="file-list">
                  {files.map((f, i) => (
                    <li className="file-item" key={`${f.name}-${i}`}>
                      <span className="name">{f.name}</span>
                      <span>{Math.round(f.size / 1024)} KB</span>
                      <button type="button" onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}>
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </FormCard>

            <FormCard title={t.step2Title}>
              <section className="chips">
                {allFocuses.map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`chip ${focus === val ? "active" : ""}`}
                    onClick={() => setFocus(val)}
                  >
                    {val}
                  </button>
                ))}
              </section>
              <section className="row">
                <input
                  value={customFocus}
                  onChange={(e) => setCustomFocus(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addCustom()}
                  placeholder={t.customFocusPlaceholder}
                />
                <button type="button" className="chip active" onClick={addCustom}>
                  {t.addBtn}
                </button>
              </section>
            </FormCard>

            <FormCard title={t.step3Title}>
              <div style={{ marginBottom: "1rem" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--muted)", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}>{t.optLayout}</span>
                <div className="chips">
                  <button
                    type="button"
                    className={`chip ${layout === "original" ? "active" : ""}`}
                    onClick={() => setLayout("original")}
                  >
                    {t.layoutOriginal}
                  </button>
                  <button
                    type="button"
                    className={`chip ${layout === "harvard" ? "active" : ""}`}
                    onClick={() => setLayout("harvard")}
                  >
                    {t.layoutHarvard}
                  </button>
                </div>
              </div>

              <section className="chips" style={{ marginBottom: "0.85rem" }}>
                {["English", "Bahasa Indonesia"].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`chip ${language === lang ? "active" : ""}`}
                    onClick={() => setLanguage(lang)}
                  >
                    {lang}
                  </button>
                ))}
              </section>
              <section className="chips" style={{ marginBottom: "0.65rem" }}>
                {TONES.map((tn) => (
                  <button
                    key={tn}
                    type="button"
                    className={`chip ${tone === tn ? "active" : ""}`}
                    onClick={() => setTone(tn)}
                  >
                    {tn}
                  </button>
                ))}
              </section>
              <section className="opts">
                {[
                  { id: "ats_keywords", label: t.optKeywords },
                  { id: "ats_verbs", label: t.optVerbs },
                  { id: "ats_quantify", label: t.optQuantify },
                  { id: "ats_format", label: t.optFormat },
                ].map((o) => (
                  <label className="opt" key={o.id}>
                    <div className="switch">
                      <input
                        type="checkbox"
                        checked={!!opts[o.id]}
                        onChange={() => setOpts((p) => ({ ...p, [o.id]: !p[o.id] }))}
                      />
                      <span className="slider"></span>
                    </div>
                    <span>{o.label}</span>
                  </label>
                ))}
                <label className="opt">
                  <div className="switch">
                    <input type="checkbox" checked={opts.ats_skills_detail} onChange={e => setOpts({...opts, ats_skills_detail: e.target.checked})} />
                    <span className="slider"></span>
                  </div>
                  <span>{t.optSkillsDetail}</span>
                </label>
                <label className="opt">
                  <div className="switch">
                    <input type="checkbox" checked={opts.ats_linkedin_style} onChange={e => setOpts({...opts, ats_linkedin_style: e.target.checked})} />
                    <span className="slider"></span>
                  </div>
                  <span>{t.optLinkedin}</span>
                </label>
                <label className="opt">
                  <div className="switch">
                    <input type="checkbox" checked={opts.ats_max_two_pages} onChange={e => setOpts({...opts, ats_max_two_pages: e.target.checked})} />
                    <span className="slider"></span>
                  </div>
                  <span>{t.opt2Pages}</span>
                </label>
                <label className="opt">
                  <div className="switch">
                    <input type="checkbox" checked={opts.education_first} onChange={e => setOpts({...opts, education_first: e.target.checked})} />
                    <span className="slider"></span>
                  </div>
                  <span>{t.optEduFirst}</span>
                </label>
                <label className="opt" style={{ borderColor: "var(--accent)" }}>
                  <div className="switch">
                    <input type="checkbox" checked={opts.ats_add_relevant_skills} onChange={e => setOpts({...opts, ats_add_relevant_skills: e.target.checked})} />
                    <span className="slider"></span>
                  </div>
                  <span>{t.optPivot}</span>
                </label>
              </section>
            </FormCard>

            <FormCard title={t.step4Title}>
              <p style={{ fontSize: "0.82rem", color: "var(--muted)", margin: "0 0 0.75rem" }}>
                {t.contactDesc}
              </p>
              <section style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <input className="text-input" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder={t.emailPlace} />
                <input className="text-input" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder={t.phonePlace} />
                <input className="text-input" value={contactAge} onChange={e => setContactAge(e.target.value)} placeholder={t.agePlace} />
                <input className="text-input" value={contactLocation} onChange={e => setContactLocation(e.target.value)} placeholder={t.locPlace} />
                <input className="text-input" value={contactWebsite} onChange={e => setContactWebsite(e.target.value)} placeholder={t.webPlace} />
              </section>
            </FormCard>

            <FormCard title={t.step5Title}>
              <textarea
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                placeholder={t.extraPlace}
              />
            </FormCard>

            <button type="button" className="primary" onClick={generate} disabled={aiOk === false}>
              {t.btnGenerate}
            </button>
          </section>
        )}

        {phase === "result" && cvData && (
          <section className="result-col">
            <section className="result-toolbar">
              <section className="score">
                <small style={{ color: "var(--muted)" }}>{t.scoreTitle}</small>
                <div className="score-display">
                  <div className="score-number">{cvData.ats_score || 85}<span>%</span></div>
                  <section className="score-bar">
                    <span style={{ width: `${cvData.ats_score || 85}%` }} />
                  </section>
                </div>
              </section>
              <section className="toolbar-btns">
                <button type="button" onClick={improve}>
                  {t.btnImprove}
                </button>
                <button type="button" className="accent" onClick={downloadPdf}>
                  {t.btnDownload}
                </button>
                <button type="button" onClick={reset}>
                  {t.btnNew}
                </button>
              </section>
            </section>

            {cvData.ats_tips?.length > 0 && (
              <section className="tips">
                {cvData.ats_tips.map((tip, i) => (
                  <span key={i}>✓ {tip}</span>
                ))}
              </section>
            )}

            {cvData.missing_info_evaluation?.length > 0 && (
              <section className="tips" style={{ backgroundColor: "#fef2f2", color: "#b91c1c", borderColor: "#fca5a5", display: "block" }}>
                <strong style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.9rem" }}>{t.evalTitle}</strong>
                <ul style={{ paddingLeft: "1.2rem", margin: 0, fontSize: "0.85rem" }}>
                  {cvData.missing_info_evaluation.map((evalText, i) => (
                    <li key={i} style={{ marginBottom: "0.25rem" }}>{evalText}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="cv-paper">
              <CVPreview cv={cvData} />
            </section>
          </section>
        )}
      </section>
    </main>
  </>
);
}

function FormCard({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
