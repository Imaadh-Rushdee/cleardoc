import React, { useState, useRef } from "react";

const READING_LEVELS = [
  { id: "simple", label: "5th grade", desc: "Very short sentences, common words" },
  { id: "plain", label: "8th grade", desc: "Everyday language, minimal jargon" },
  { id: "standard", label: "High school", desc: "Clear but keeps necessary terms" },
];

const LANGUAGES = [
  "English", "Spanish", "Mandarin Chinese", "Vietnamese", "Tagalog",
  "Arabic", "French", "Haitian Creole", "Korean", "Russian", "Portuguese", "Hindi",
];

const SAMPLE = `NOTICE OF PROPOSED RATE ADJUSTMENT

Pursuant to Section 4.2 of your enrollment agreement, be advised that your monthly premium contribution is subject to adjustment effective the first day of the subsequent billing cycle. Failure to remit payment within the grace period stipulated herein (net fifteen (15) days from the date of this notice) may result in lapse of coverage and forfeiture of accrued benefits, subject to reinstatement provisions outlined in Section 7.1, which may require submission of a Certificate of Continuous Coverage and payment of any outstanding arrears plus applicable reinstatement fees.`;

function StampBadge({ show }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 18,
        right: 18,
        transform: show ? "rotate(-8deg) scale(1)" : "rotate(-8deg) scale(0.4)",
        opacity: show ? 1 : 0,
        transition: "transform 420ms cubic-bezier(.2,1.6,.4,1), opacity 280ms ease",
        border: "3px solid var(--stamp)",
        color: "var(--stamp)",
        borderRadius: "6px",
        padding: "6px 12px",
        fontFamily: "var(--font-mono)",
        fontWeight: 700,
        fontSize: "12px",
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        pointerEvents: "none",
        mixBlendMode: "multiply",
      }}
    >
      Plain&nbsp;Language ✓
    </div>
  );
}

export default function ClearDoc() {
  const [original, setOriginal] = useState("");
  const [level, setLevel] = useState("plain");
  const [language, setLanguage] = useState("English");
  const [output, setOutput] = useState("");
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stamped, setStamped] = useState(false);
  const outputRef = useRef(null);

  const levelInfo = READING_LEVELS.find((l) => l.id === level);

  async function handleSimplify() {
    if (!original.trim()) return;
    setLoading(true);
    setError("");
    setStamped(false);
    setOutput("");
    setTerms([]);

    const sys = `You rewrite confusing official documents (medical, legal, government, insurance, housing) into plain language for people who found them confusing. Target reading level: ${levelInfo.label} (${levelInfo.desc}). Output language: ${language}, regardless of the input language.

Respond ONLY with a JSON object, no markdown fences, no preamble:
{
  "plain_text": "the rewritten document in plain language, in ${language}",
  "key_terms": [{"term": "original confusing term or phrase", "meaning": "one short plain-language explanation"}]
}
Include at most 5 key_terms, only ones that really matter (deadlines, money, consequences, legal terms). Keep plain_text faithful to the original's actual meaning and any dates, dollar amounts, or deadlines — never invent or drop numbers.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: sys,
          messages: [{ role: "user", content: original }],
        }),
      });

      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      const text = data.content.map((b) => b.text || "").join("\n");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);

      setOutput(parsed.plain_text || "");
      setTerms(Array.isArray(parsed.key_terms) ? parsed.key_terms : []);
      setTimeout(() => setStamped(true), 120);
    } catch (e) {
      setError("Something went wrong translating this document. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function loadSample() {
    setOriginal(SAMPLE);
    setOutput("");
    setTerms([]);
    setStamped(false);
    setError("");
  }

  return (
    <div
      style={{
        "--paper": "#FAF8F3",
        "--paper-line": "#E4DFD2",
        "--ink": "#1C2B45",
        "--ink-soft": "#4B5A75",
        "--stamp": "#B23A2E",
        "--highlight": "#FFD966",
        "--muted": "#7C8698",
        "--font-display": "'Courier New', 'Courier', monospace",
        "--font-body": "Georgia, 'Iowan Old Style', serif",
        "--font-mono": "'Courier New', monospace",
        background: "var(--paper)",
        minHeight: "100%",
        fontFamily: "var(--font-body)",
        color: "var(--ink)",
        padding: "0",
      }}
    >
      <style>{`
        * { box-sizing: border-box; }
        .cd-textarea::placeholder { color: var(--muted); opacity: 1; }
        .cd-btn { cursor: pointer; }
        .cd-btn:focus-visible, .cd-select:focus-visible, .cd-level:focus-visible {
          outline: 2px solid var(--ink); outline-offset: 2px;
        }
        .cd-level input { accent-color: var(--ink); }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }
        @media (max-width: 820px) {
          .cd-grid { grid-template-columns: 1fr !important; }
          .cd-hero-title { font-size: 34px !important; }
        }
      `}</style>

      {/* Header / masthead */}
      <div style={{ borderBottom: "1px solid var(--paper-line)", padding: "28px 32px 22px" }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--muted)",
              marginBottom: 10,
            }}
          >
            No. 01 — Document Decoder
          </div>
          <h1
            className="cd-hero-title"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 700,
              fontSize: 44,
              lineHeight: 1.1,
              margin: 0,
              letterSpacing: "-0.01em",
            }}
          >
            Clear<span style={{ color: "var(--stamp)" }}>Doc</span>
          </h1>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 17,
              color: "var(--ink-soft)",
              maxWidth: 560,
              marginTop: 10,
              marginBottom: 0,
            }}
          >
            Paste a confusing medical bill, lease, or government notice.
            Get it back in plain language — at the reading level and in
            the language that works for you.
          </p>
        </div>
      </div>

      {/* Controls bar */}
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "22px 32px 0" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 24,
            alignItems: "flex-end",
            paddingBottom: 18,
            borderBottom: "1px dashed var(--paper-line)",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: 8,
              }}
            >
              Reading level
            </div>
            <div style={{ display: "flex", gap: 14 }}>
              {READING_LEVELS.map((l) => (
                <label
                  key={l.id}
                  className="cd-level"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontFamily: "var(--font-mono)",
                    fontSize: 13,
                    color: level === l.id ? "var(--ink)" : "var(--muted)",
                    cursor: "pointer",
                  }}
                  title={l.desc}
                >
                  <input
                    type="radio"
                    name="level"
                    value={l.id}
                    checked={level === l.id}
                    onChange={() => setLevel(l.id)}
                  />
                  {l.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: 8,
              }}
            >
              Output language
            </div>
            <select
              className="cd-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 13,
                padding: "7px 10px",
                border: "1px solid var(--ink)",
                background: "var(--paper)",
                color: "var(--ink)",
                borderRadius: 3,
              }}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <button
            className="cd-btn"
            onClick={loadSample}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 12,
              letterSpacing: "0.06em",
              color: "var(--ink-soft)",
              background: "transparent",
              border: "1px solid var(--paper-line)",
              borderRadius: 3,
              padding: "8px 12px",
              marginLeft: "auto",
            }}
          >
            Try a sample document
          </button>
        </div>
      </div>

      {/* Workspace */}
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "26px 32px 40px" }}>
        <div className="cd-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {/* Original */}
          <div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: 8,
              }}
            >
              Original document
            </div>
            <textarea
              className="cd-textarea"
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              placeholder="Paste the confusing text here — a bill, a lease clause, a notice from an agency..."
              style={{
                width: "100%",
                minHeight: 340,
                resize: "vertical",
                fontFamily: "var(--font-body)",
                fontSize: 15,
                lineHeight: 1.6,
                padding: 16,
                border: "1px solid var(--ink)",
                background: "#fff",
                color: "var(--ink)",
                borderRadius: 4,
              }}
            />
            <button
              className="cd-btn"
              onClick={handleSimplify}
              disabled={loading || !original.trim()}
              style={{
                marginTop: 12,
                width: "100%",
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "13px 18px",
                background: loading || !original.trim() ? "var(--paper-line)" : "var(--ink)",
                color: loading || !original.trim() ? "var(--muted)" : "var(--paper)",
                border: "none",
                borderRadius: 4,
                transition: "background 150ms ease",
              }}
            >
              {loading ? "Translating…" : "Make it plain"}
            </button>
            {error && (
              <div style={{ color: "var(--stamp)", fontSize: 13, marginTop: 10, fontFamily: "var(--font-mono)" }}>
                {error}
              </div>
            )}
          </div>

          {/* Output */}
          <div style={{ position: "relative" }}>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: 8,
              }}
            >
              Plain language
            </div>
            <div
              ref={outputRef}
              style={{
                position: "relative",
                width: "100%",
                minHeight: 340,
                padding: 16,
                border: "1px solid var(--paper-line)",
                background: "#FFFDF9",
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <StampBadge show={stamped} />
              {!output && !loading && (
                <div style={{ color: "var(--muted)", fontSize: 14, fontStyle: "italic" }}>
                  Your plain-language version will appear here.
                </div>
              )}
              {loading && (
                <div style={{ color: "var(--muted)", fontSize: 14, fontFamily: "var(--font-mono)" }}>
                  Reading the document…
                </div>
              )}
              {output && (
                <p style={{ fontSize: 15.5, lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>
                  {output}
                </p>
              )}
            </div>

            {terms.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--muted)",
                    marginBottom: 8,
                  }}
                >
                  Terms worth knowing
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {terms.map((t, i) => (
                    <div key={i} style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                      <span
                        style={{
                          background: "var(--highlight)",
                          padding: "1px 6px",
                          borderRadius: 3,
                          fontWeight: 700,
                        }}
                      >
                        {t.term}
                      </span>
                      <span style={{ color: "var(--ink-soft)" }}> — {t.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 980,
          margin: "0 auto",
          padding: "0 32px 30px",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--muted)",
          letterSpacing: "0.04em",
        }}
      >
        Built for CTRL-V — access to information shouldn't require a law degree.
      </div>
    </div>
  );
}
