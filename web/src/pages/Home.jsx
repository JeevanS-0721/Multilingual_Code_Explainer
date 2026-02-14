// web/src/pages/Home.jsx
import React, { useState, useRef } from "react";
import Header from "../components/UI/Header";
import CodeEditor from "../components/Editor/CodeEditor";

/* CTA bar */
function HeroCTAs({ onOpenDemo, onToggleHighlights, onOpenApp, showHighlights }) {
  return (
    <div
      className="hero-ctas-bar"
      style={{
        display: "flex",
        justifyContent: "center",
        gap: 14,
        padding: "12px 16px",
        borderRadius: 12,
        background: "linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))",
        backdropFilter: "blur(8px)"
      }}
    >
      <button
        className="link-btn"
        onClick={onOpenDemo}
        style={{
          padding: "8px 14px",
          borderRadius: 8,
          border: "1px solid rgba(255,255,255,0.15)",
          background: "transparent",
          fontWeight: 600
        }}
      >
        Try the mini demo
      </button>

      <button
        className="link-btn"
        onClick={onToggleHighlights}
        style={{
          padding: "8px 14px",
          borderRadius: 8,
          border: "none",
          background: "transparent",
          fontWeight: 600,
          color: showHighlights ? "#ff4a4a" : "inherit"
        }}
      >
        {showHighlights ? "Hide highlights" : "Show highlights"}
      </button>

      <button
        className="link-plain"
        onClick={onOpenApp}
        style={{
          padding: "8px 14px",
          borderRadius: 8,
          border: "none",
          background: "transparent",
          fontWeight: 600,
          color: "#2b6ce4"
        }}
      >
        Open App
      </button>
    </div>
  );
}

export default function Home() {
  const [showHighlights, setShowHighlights] = useState(true);
  const [showMiniDemo, setShowMiniDemo] = useState(false);
  const [demoCode, setDemoCode] = useState("def add(a,b):\n    return a+b");
  const [demoExplanation, setDemoExplanation] = useState(null);
  const previewRef = useRef(null);

  const openApp = () => (window.location.href = "/app");
  const toggleHighlights = () => setShowHighlights((s) => !s);
  const toggleMiniDemo = () => setShowMiniDemo((s) => !s);

  function runMiniExplain() {
    const lines = demoCode.split("\n");
    const explained = lines
      .map((line, i) => {
        const t = line.trim();
        if (!t) return `Line ${i + 1}: (empty)`;
        if (t.startsWith("def ")) return `Line ${i + 1}: defines a function`;
        if (t.startsWith("return ")) return `Line ${i + 1}: returns a value`;
        return `Line ${i + 1}: ${t}`;
      })
      .join("\n");

    setDemoExplanation(explained);
    previewRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const resetDemo = () => {
    setDemoCode("def add(a,b):\n    return a+b");
    setDemoExplanation(null);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      <div className="container home-container" style={{ paddingTop: 20 }}>
        
        {/* CTA BAR */}
        <HeroCTAs
          onOpenDemo={toggleMiniDemo}
          onToggleHighlights={toggleHighlights}
          onOpenApp={openApp}
          showHighlights={showHighlights}
        />

        {/* HERO SECTION */}
        <div className="home-hero" style={{ marginTop: 30, display: "flex", gap: 40 }}>
          <div className="hero-left">
            <h1 className="hero-title" style={{ color: "var(--text-primary)" }}>
              Explain code in plain language — in your language
            </h1>

            <p className="hero-sub">
              Paste code, pick a language and get a concise line-by-line explanation.
            </p>
          </div>

          {/* LOGO + CARD */}
          <div
            className="mock-illustration"
            style={{
              width: 340,
              height: 240,
              borderRadius: 20,
              background: "rgba(255,255,255,0.04)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 14
            }}
          >
            {/* ❤️ Dragon Flame SVG */}
            <svg viewBox="0 0 120 120" width="180" height="180">
              <defs>
                <linearGradient id="gradDragon" x1="0" x2="1">
                  <stop offset="0" stopColor="#ff4b4b" />
                  <stop offset="0.6" stopColor="#d91500" />
                  <stop offset="1" stopColor="#7a0000" />
                </linearGradient>
              </defs>

              <rect x="12" y="12" width="96" height="96" rx="16" fill="url(#gradDragon)" />

              <path
                d="M60 38c10-14 28-6 26 10-2 12-14 22-22 28-8-6-20-16-22-28-2-16 16-24 26-10z"
                fill="white"
                opacity="0.9"
              />

              <circle cx="85" cy="30" r="6" fill="#ffffff55" />
            </svg>
          </div>
        </div>

        {/* HIGHLIGHTS */}
        {showHighlights && (
          <div className="highlights" style={{ marginTop: 40 }}>
            <h3>Highlights</h3>

            <div className="feature-grid">
              <div className="feature-card">
                <strong>Multilingual</strong>
                <p>Explain code in English, Hindi, Telugu, Kannada, Tamil & more.</p>
              </div>

              <div className="feature-card">
                <strong>Fast Explanations</strong>
                <p>Concise line-by-line breakdowns.</p>
              </div>

              <div className="feature-card">
                <strong>Auto Detection</strong>
                <p>Understands Python, JS, Java, C++, etc.</p>
              </div>

              <div className="feature-card">
                <strong>Save & Revisit</strong>
                <p>History stored for later review.</p>
              </div>
            </div>
          </div>
        )}

        {/* MINI DEMO */}
        {showMiniDemo && (
          <div className="mini-demo" style={{ marginTop: 40 }}>
            <h3>Try a quick demo</h3>

            <div className="demo-row" style={{ display: "flex", gap: 20 }}>
              
              {/* LEFT EDITOR */}
              <div className="mini-demo-card" style={{ flex: 1 }}>
                <div className="mini-editor" style={{ height: 200 }}>
                  <CodeEditor
                    code={demoCode}
                    setCode={setDemoCode}
                    onDetect={() => {}}
                    highlightLine={null}
                  />
                </div>

                <button onClick={runMiniExplain}>Explain 🔥</button>
                <button onClick={resetDemo}>Reset</button>
              </div>

              {/* RIGHT PREVIEW */}
              <div
                className="mini-demo-card"
                style={{ width: "40%", minHeight: 200 }}
                ref={previewRef}
              >
                <h4>Preview</h4>
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {demoExplanation || "No explanation yet"}
                </pre>
              </div>
            </div>
          </div>
        )}

        <div className="page-footer">Made with ❤️ — Multilingual Code Explainer</div>
      </div>
    </div>
  );
}
