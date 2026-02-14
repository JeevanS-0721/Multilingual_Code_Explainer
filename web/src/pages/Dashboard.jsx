// web/src/pages/Dashboard.jsx
import React, { useState, useRef } from "react";
import CodeEditor from "../components/Editor/CodeEditor";
import HistoryList from "../components/History/HistoryList";
import ExplanationPanel from "../components/Explanation/ExplanationPanel";
import api from "../lib/api";

import Header from "../components/UI/Header";
import FlameButton from "../components/UI/FlameButton";

const LANG_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "te", label: "తెలుగు" },
  { value: "kn", label: "ಕನ್ನಡ" },
  { value: "ta", label: "தமிழ்" },
];

export default function Dashboard() {
  const [code, setCode] = useState("def add(a,b):\n    return a+b");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState("en");
  const [saveOpt, setSaveOpt] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const historyRef = useRef(null);
  const editorRef = useRef(null);

  async function handleExplain() {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post("/explain", {
        code,
        nat_lang: lang,
        save: saveOpt
      });
      setResult(res.data || res);
    } catch (e) {
      setResult({ error: "Failed to generate explanation" });
    } finally {
      setLoading(false);
    }
  }

  function handleLoadFromHistory(item) {
    setCode(item.code || "");
    setResult({
      explanation_en: item.explanation_en,
      explanation_translated: item.explanation_translated
    });
    setShowHistory(false);
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />

      {/* HISTORY DRAWER */}
      <div className={`history-drawer ${showHistory ? "open" : ""}`}>
        <div className="history-drawer-header">
          <div className="history-drawer-title">History</div>

          <button
            className="history-drawer-close"
            onClick={() => setShowHistory(false)}
            aria-label="Close history"
          >
          ×
          </button>
        </div>

        <div className="history-drawer-body">
          <HistoryList ref={historyRef} onLoad={handleLoadFromHistory} />
      </div>
    </div>
    {showHistory && (
     <div
       className="history-overlay"
       onClick={() => setShowHistory(false)}
     />
    )}


      <div className="container">

        {/* CONTROLS BAR */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button className="ghost-btn" onClick={() => setShowHistory(true)}>
              📜 History
            </button>

            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="lang-select"
            >
              {LANG_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <label style={{ fontSize: 13 }}>
              <input
                type="checkbox"
                checked={saveOpt}
                onChange={(e) => setSaveOpt(e.target.checked)}
              />{" "}
              Save
            </label>

            <FlameButton onClick={handleExplain} disabled={loading}>
              {loading ? "Explaining..." : "Explain 🔥"}
            </FlameButton>
          </div>
        </div>

        {/* MAIN WORKSPACE */}
        <div className="workspace-grid">

          {/* EDITOR */}
          <div className="workspace-panel">
            <div className="panel-title">Editor</div>
            <div className="editor-wrap">
              <CodeEditor
                ref={editorRef}
                code={code}
                setCode={setCode}
              />
            </div>
          </div>

          {/* EXPLANATION */}
          <div className="workspace-panel">
            <div className="panel-title">Explanation</div>

            {!loading && result && (
              <ExplanationPanel
                rawText={
                  result.explanation_translated ||
                  result.explanation_en ||
                  ""
                }
              />
            )}

            {loading && <div>Generating explanation...</div>}
            {!loading && !result && <div className="badge">No explanation yet</div>}
          </div>

        </div>

        <div className="page-footer">
          Made with ❤️ — Multilingual Code Explainer
        </div>
      </div>
    </div>
  );
}
