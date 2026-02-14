import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import api from "../../lib/api";

export default function MiniDemo() {
  const [code, setCode] = useState("def add(a,b):\n    return a+b");
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");

  async function handleExplain() {
    setLoading(true);
    setExplanation("");
    try {
      const payload = { code, nat_lang: "en", save: false };
      const res = await api.post("/explain", payload);
      const data = res?.data || {};
      setExplanation(
        data.explanation_translated ||
        data.explanation_en ||
        "No explanation returned."
      );
    } catch {
      setExplanation("Backend not running. Open the full app to explain.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mini-demo-card">
      <div style={{ display: "flex", gap: 24 }}>
        
        {/* LEFT: Editor */}
        <div style={{ flex: 1 }}>
          <div className="mini-title">Live Demo</div>

          <div className="editor-wrap mini-editor">
            <Editor
              height="180px"
              defaultLanguage="python"
              value={code}
              onChange={(v) => setCode(v || "")}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                lineNumbers: "on"
              }}
            />
          </div>

          {/* BUTTONS — ONLY ONCE */}
          <div className="mini-demo-actions">
            <button
              className="flame-btn"
              onClick={handleExplain}
              disabled={loading}
            >
              {loading ? "Explaining..." : "Explain 🔥"}
            </button>

            <button
              className="ghost-btn"
              onClick={() => {
                setCode("def add(a,b):\n    return a+b");
                setExplanation("");
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* RIGHT: Preview */}
        <div style={{ width: 360 }}>
          <div className="mini-title">Preview</div>
          <div className="explain-panel">
            {explanation ? (
              <pre>{explanation}</pre>
            ) : (
              <div className="badge">No explanation yet</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
