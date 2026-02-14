// web/src/components/Explanation/ExplanationPanel.jsx
import React, { useState, useEffect, useRef } from "react";

/**
 * Props:
 *  - structured: { summary, lines: [{n, code, explain}] } | null
 *  - rawText: string
 *  - highlightLine: number | null  -> when non-null, the panel will scroll that line into view and apply a visual highlight
 *  - onLineHover(lineNumber) -> optional callback when user hovers panel line
 *  - onLineOut() -> optional callback when user stops hovering a panel line
 */
export default function ExplanationPanel({
  structured,
  rawText,
  highlightLine,
  onLineHover,
  onLineOut
}) {
  const [openLines, setOpenLines] = useState({});
  const [hoveredLine, setHoveredLine] = useState(null);
  const containerRef = useRef(null);

  function toggleLine(n) {
    setOpenLines((s) => ({ ...s, [n]: !s[n] }));
  }

  // When highlightLine prop changes, scroll that item into view and set visual hover state
  useEffect(() => {
    if (!highlightLine) return;
    const el = containerRef.current && containerRef.current.querySelector(`#line-${highlightLine}`);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    // set hovered-like state so UI shows highlight
    setHoveredLine(highlightLine);

    // don't clear hoveredLine here; parent controls it. But we still show toast via global hook for homepage.
    try {
      if (window && typeof window.showHoverLine === "function") window.showHoverLine(highlightLine);
    } catch (e) {}
  }, [highlightLine]);

  // Render fallback when nothing yet
  if (!structured && !rawText) {
    return (
      <div className="panel card" style={{ padding: 16 }}>
        <div style={{ opacity: 0.7 }}>Explanation will appear here.</div>
      </div>
    );
  }

  // If structured exists, render nicely
  if (structured && typeof structured === "object") {
    const { summary = "", lines = [] } = structured;
    return (
      <div className="panel card" style={{ padding: 18, minHeight: 220 }} ref={containerRef}>
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>Summary</div>
          <div style={{ marginTop: 6, lineHeight: 1.4, color: "var(--muted, #cbd5e1)" }}>
            {summary}
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Line-by-line</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {lines.map((ln) => {
              const isHovered = hoveredLine === ln.n || highlightLine === ln.n;
              return (
                <div
                  key={ln.n}
                  id={`line-${ln.n}`}
                  onMouseEnter={() => {
                    setHoveredLine(ln.n);
                    if (typeof onLineHover === "function") onLineHover(ln.n);
                    try { if (window && typeof window.showHoverLine === "function") window.showHoverLine(ln.n); } catch(e) {}
                  }}
                  onMouseLeave={() => {
                    setHoveredLine(null);
                    if (typeof onLineOut === "function") onLineOut(ln.n);
                    try { if (window && typeof window.showHoverLine === "function") window.showHoverLine(null); } catch(e) {}
                  }}
                  style={{
                    borderRadius: 10,
                    padding: 10,
                    background: isHovered ? "linear-gradient(90deg, rgba(255,120,80,0.06), rgba(255,120,80,0.02))" : "rgba(255,255,255,0.02)",
                    border: isHovered ? "1px solid rgba(255,120,80,0.14)" : "1px solid rgba(255,255,255,0.03)",
                    transition: "background .12s, border .12s",
                    cursor: "default",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ maxWidth: "78%" }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {ln.n}) <span style={{ fontFamily: "monospace", fontWeight: 600 }}>{ln.code}</span>
                      </div>
                      <div style={{ marginTop: 6, color: "var(--muted, #cbd5e1)", fontSize: 13 }}>
                        {ln.explain || <em style={{ opacity: 0.7 }}>— no explanation provided —</em>}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleLine(ln.n)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "var(--muted, #9aa4b2)",
                        cursor: "pointer",
                        padding: 6,
                        borderRadius: 8,
                      }}
                      aria-label={`toggle-line-${ln.n}`}
                      title="Toggle full line"
                    >
                      {openLines[ln.n] ? "▲" : "▼"}
                    </button>
                  </div>

                  {openLines[ln.n] && (
                    <div style={{ marginTop: 8, fontFamily: "monospace", fontSize: 12, color: "var(--muted, #9aa4b2)" }}>
                      {ln.code}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Fallback: render raw assistant output preformatted
  return (
    <div className="panel card" style={{ padding: 16 }}>
      <div style={{ fontSize: 13, color: "var(--muted, #cbd5e1)", whiteSpace: "pre-wrap" }}>{rawText}</div>
    </div>
  );
}
