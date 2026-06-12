export default function CVPreview({ cv }) {
  if (!cv) return null;
  const c = cv.contact || {};

  const isHarvard = cv.layout === "harvard";

  if (isHarvard) {
    const contactItems = [];
    if (c.email) {
      contactItems.push(
        <a key="email" href={`mailto:${c.email}`}>
          {c.email.toUpperCase()}
        </a>
      );
    }
    if (c.phone) contactItems.push(c.phone.toUpperCase());
    if (c.age) contactItems.push(c.age.toUpperCase());
    if (c.location) contactItems.push(c.location.toUpperCase());
    if (c.website) {
      contactItems.push(
        <a
          key="web"
          href={c.website.includes("http") ? c.website : `https://${c.website}`}
          target="_blank"
          rel="noreferrer"
        >
          {c.website.toUpperCase()}
        </a>
      );
    }

    return (
      <article
        className="cv-doc layout-harvard"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif", color: "#111", textAlign: "left" }}
      >
        <div
          className="header-container"
          style={{ textAlign: "center", marginBottom: "12px", display: "block" }}
        >
          <div
            className="name"
            style={{
              fontSize: "20pt",
              fontWeight: "bold",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#000",
              marginBottom: "4px",
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            {cv.name}
          </div>
          <div
            className="title"
            style={{
              fontSize: "10pt",
              fontWeight: "bold",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#444",
              marginBottom: "8px",
            }}
          >
            {cv.title}
          </div>
          <div
            className="contact-info"
            style={{
              fontSize: "8.5pt",
              color: "#333",
              marginTop: "4px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "6px 8px",
            }}
          >
            {contactItems.map((item, idx) => (
              <span key={idx}>
                {item}
                {idx < contactItems.length - 1 && (
                  <span
                    className="contact-separator"
                    style={{ color: "#777", fontWeight: "normal", marginLeft: "8px" }}
                  >
                    |
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {cv.summary && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.summary || "Professional Summary"}
            </div>
            <p
              className="summary"
              style={{ textAlign: "justify", fontSize: "9.5pt", color: "#111", marginTop: "4px" }}
            >
              {cv.summary}
            </p>
          </div>
        )}

        {cv.education_first && cv.education?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.education || "Academic Record"}
            </div>
            {cv.education.map((ed, i) => (
              <div className="edu-block" key={i} style={{ marginBottom: "8px" }}>
                <div
                  className="edu-head"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: "1px",
                  }}
                >
                  <div className="edu-institution" style={{ fontWeight: "bold", color: "#000" }}>
                    {ed.institution}
                  </div>
                  <div className="edu-period" style={{ fontWeight: "bold", color: "#222" }}>
                    {ed.period}
                  </div>
                </div>
                <div className="edu-degree" style={{ fontStyle: "italic", color: "#222" }}>
                  {ed.degree}
                </div>
                {ed.details && (
                  <div className="edu-detail" style={{ fontSize: "9.5pt", color: "#333", marginTop: "1px" }}>
                    {ed.details}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {cv.skills?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.skills || "Skills"}
            </div>
            <p
              className="skills-line"
              style={{ fontSize: "9.5pt", color: "#222", marginTop: "4px", lineHeight: "1.5" }}
            >
              {cv.skills.map((skill, index) => (
                <span key={index}>
                  {skill}
                  {index < cv.skills.length - 1 && (
                    <span
                      className="skills-dot"
                      style={{ color: "#444", margin: "0 5px", fontWeight: "bold" }}
                    >
                      &bull;
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>
        )}

        {cv.experience?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.experience || "Professional Experience"}
            </div>
            {cv.experience.map((e, i) => (
              <div className="entry" key={i} style={{ marginBottom: "10px" }}>
                <div
                  className="entry-head"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: "2px",
                  }}
                >
                  <div
                    className="entry-left"
                    style={{ fontWeight: "bold", fontSize: "10pt", color: "#000" }}
                  >
                    {e.role}
                    {e.company && (
                      <>
                        <span className="subtitle-separator" style={{ fontWeight: "normal", color: "#555" }}>
                          {" "}
                          —{" "}
                        </span>
                        <span
                          className="subtitle"
                          style={{ fontWeight: "normal", fontStyle: "italic", color: "#333" }}
                        >
                          {e.company}
                        </span>
                      </>
                    )}
                  </div>
                  <div
                    className="entry-right"
                    style={{
                      fontSize: "9.5pt",
                      color: "#222",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      marginLeft: "15px",
                    }}
                  >
                    {e.period}
                  </div>
                </div>
                {e.bullets?.length > 0 && (
                  <ul
                    className="bullets"
                    style={{ paddingLeft: "15px", listStyleType: "disc", marginTop: "3px" }}
                  >
                    {e.bullets.map((b, j) => (
                      <li
                        key={j}
                        style={{
                          marginBottom: "2px",
                          fontSize: "9.5pt",
                          color: "#222",
                          textAlign: "justify",
                        }}
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {cv.projects?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.projects_section_title || "Strategic AI & Engineering Projects"}
            </div>
            {cv.projects.map((p, i) => (
              <div className="entry" key={i} style={{ marginBottom: "10px" }}>
                <div
                  className="entry-head"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: "2px",
                  }}
                >
                  <div
                    className="entry-left"
                    style={{ fontWeight: "bold", fontSize: "10pt", color: "#000" }}
                  >
                    {p.name}
                    {p.stack && (
                      <>
                        <span className="subtitle-separator" style={{ fontWeight: "normal", color: "#555" }}>
                          {" "}
                          —{" "}
                        </span>
                        <span
                          className="subtitle"
                          style={{ fontWeight: "normal", fontStyle: "italic", color: "#333" }}
                        >
                          {p.stack}
                        </span>
                      </>
                    )}
                  </div>
                  <div
                    className="entry-right"
                    style={{
                      fontSize: "9.5pt",
                      color: "#222",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      marginLeft: "15px",
                    }}
                  >
                    Project
                  </div>
                </div>
                {p.bullets?.length > 0 && (
                  <ul
                    className="bullets"
                    style={{ paddingLeft: "15px", listStyleType: "disc", marginTop: "3px" }}
                  >
                    {p.bullets.map((b, j) => (
                      <li
                        key={j}
                        style={{
                          marginBottom: "2px",
                          fontSize: "9.5pt",
                          color: "#222",
                          textAlign: "justify",
                        }}
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {!cv.education_first && cv.education?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.education || "Academic Record"}
            </div>
            {cv.education.map((ed, i) => (
              <div className="edu-block" key={i} style={{ marginBottom: "8px" }}>
                <div
                  className="edu-head"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: "1px",
                  }}
                >
                  <div className="edu-institution" style={{ fontWeight: "bold", color: "#000" }}>
                    {ed.institution}
                  </div>
                  <div className="edu-period" style={{ fontWeight: "bold", color: "#222" }}>
                    {ed.period}
                  </div>
                </div>
                <div className="edu-degree" style={{ fontStyle: "italic", color: "#222" }}>
                  {ed.degree}
                </div>
                {ed.details && (
                  <div className="edu-detail" style={{ fontSize: "9.5pt", color: "#333", marginTop: "1px" }}>
                    {ed.details}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {cv.honors?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.honors || "Honors & Certifications"}
            </div>
            {cv.honors.map((h, i) => (
              <div className="honor-block" key={i} style={{ marginBottom: "8px" }}>
                <div
                  className="honor-head"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: "1px",
                  }}
                >
                  <div className="honor-name" style={{ fontWeight: "bold", color: "#000" }}>
                    {h.name}
                  </div>
                  <div className="honor-period" style={{ fontWeight: "bold", color: "#222" }}>
                    {h.period}
                  </div>
                </div>
                {h.issuer && (
                  <div className="honor-issuer" style={{ fontSize: "9.5pt", color: "#333", marginTop: "1px" }}>
                    {h.issuer}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {cv.languages?.length > 0 && (
          <div className="section" style={{ marginTop: "14px", marginBottom: "8px" }}>
            <div
              className="section-title"
              style={{
                fontSize: "11pt",
                fontWeight: "bold",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#000",
                marginBottom: "2px",
                paddingBottom: "2px",
                borderBottom: "1px solid #000",
              }}
            >
              {cv.section_titles?.languages || "Languages"}
            </div>
            {cv.languages.map((lang, i) => (
              <div
                className="lang-line"
                key={i}
                style={{ fontSize: "9.5pt", marginBottom: "2px", color: "#222" }}
              >
                <strong>{lang.language}</strong> <span>({lang.level})</span>
              </div>
            ))}
          </div>
        )}
      </article>
    );
  }

  return (
    <article className="cv-doc">
      <div className="header-container">
        <div className="header-left">
          <div className="name">{cv.name}</div>
          <div className="title">{cv.title}</div>
        </div>
        <div className="header-right">
          {c.email && (
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              <a href={`mailto:${c.email}`}>{c.email.toUpperCase()}</a>
            </div>
          )}
          {c.phone && (
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
              {c.phone.toUpperCase()}
            </div>
          )}
          {c.age && (
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              {c.age.toUpperCase()}
            </div>
          )}
          {c.location && (
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              {c.location.toUpperCase()}
            </div>
          )}
          {c.website && (
            <div className="contact-item">
              <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.91-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.34.16-2h4.68c.09.66.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>
              <a href={c.website.includes('http') ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer">
                {c.website.toUpperCase()}
              </a>
            </div>
          )}
        </div>
      </div>
      <div className="header-divider"></div>

      {cv.summary && (
        <div className="section">
          <div className="section-title">Professional Summary</div>
          <div className="section-divider"></div>
          <p className="summary">{cv.summary}</p>
        </div>
      )}

      {cv.education_first && cv.education?.length > 0 && (
        <div className="section">
          <div className="section-title">Academic Record</div>
          <div className="section-divider"></div>
          {cv.education.map((ed, i) => (
            <div className="edu-block" key={i} style={{ marginBottom: "8px" }}>
              <div className="edu-degree" style={{ fontWeight: "700", fontSize: "11pt", color: "#000" }}>{ed.degree}</div>
              <div className="edu-line" style={{ fontSize: "10pt", color: "#444" }}>
                {ed.institution}
                {ed.period && ` · ${ed.period}`}
              </div>
              {ed.details && <div className="edu-detail" style={{ fontSize: "10pt", color: "#555", marginTop: "1px" }}>{ed.details}</div>}
            </div>
          ))}
        </div>
      )}

      {cv.skills?.length > 0 && (
        <div className="section">
          <div className="section-title">Skills</div>
          <div className="section-divider"></div>
          <p className="skills-line">
            {cv.skills.map((skill, index) => (
              <span key={index}>
                {skill}
                {index < cv.skills.length - 1 && (
                  <span className="skills-dot">&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>
                )}
              </span>
            ))}
          </p>
        </div>
      )}

      {cv.experience?.length > 0 && (
        <div className="section">
          <div className="section-title">Professional Experience</div>
          <div className="section-divider"></div>
          {cv.experience.map((e, i) => (
            <div className="entry" key={i}>
              <div className="entry-head">
                <div className="entry-left">{e.role}</div>
                <div className="entry-right">{e.period}</div>
              </div>
              {e.company && <div className="company-line">{e.company}</div>}
              {e.bullets?.length > 0 && (
                <ul className="bullets">
                  {e.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {cv.projects?.length > 0 && (
        <div className="section">
          <div className="section-title">
            {cv.projects_section_title || "Strategic AI & Engineering Projects"}
          </div>
          <div className="section-divider"></div>
          {cv.projects.map((p, i) => (
            <div className="entry" key={i}>
              <div className="entry-head">
                <div className="entry-left">{p.name}</div>
                <div className="entry-right">{p.stack}</div>
              </div>
              {p.bullets?.length > 0 && (
                <ul className="bullets">
                  {p.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="bottom-grid">
        <div className="col-left">
          {!cv.education_first && cv.education?.length > 0 && (
            <div className="section" style={{ marginTop: 0 }}>
              <div className="section-title">Academic Record</div>
              <div className="section-divider"></div>
              {cv.education.map((ed, i) => (
                <div className="edu-block" key={i}>
                  <div className="edu-degree">{ed.degree}</div>
                  <div className="edu-line">
                    {ed.institution}
                    {ed.period && ` · ${ed.period}`}
                  </div>
                  {ed.details && <div className="edu-detail">{ed.details}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="col-right">
          {cv.honors?.length > 0 && (
            <div className="section" style={{ marginTop: 0 }}>
              <div className="section-title">Honors & Certifications</div>
              <div className="section-divider"></div>
              {cv.honors.map((h, i) => (
                <div className="honor-block" key={i}>
                  <div className="honor-name">{h.name}</div>
                  <div className="honor-sub">
                    {h.period}
                    {h.issuer && ` · ${h.issuer}`}
                  </div>
                </div>
              ))}
            </div>
          )}

          {cv.languages?.length > 0 && (
            <div className="section">
              <div className="section-title">Languages</div>
              <div className="section-divider"></div>
              {cv.languages.map((lang, i) => (
                <div className="lang-line" key={i}>
                  <strong>{lang.language}</strong> <span>({lang.level})</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
