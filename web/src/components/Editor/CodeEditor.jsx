// web/src/components/Editor/CodeEditor.jsx
import React, {
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
  useCallback
} from "react";
import Editor from "@monaco-editor/react";

const CodeEditor = forwardRef(function CodeEditor(
  { code, setCode, highlightLine = null, onDetect, onLineHover, onLineOut },
  ref
) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);
  const hoverTimeoutRef = useRef(null);

  function handleEditorDidMount(editor, monaco) {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // ensure visible height if parent provided
    try {
      const domNode = editor.getDomNode();
      if (domNode) {
        domNode.style.minHeight = "300px";
      }
    } catch (e) {}

    try {
      const model = editor.getModel();
      if (model && onDetect) {
        const langId = model.getLanguageId ? model.getLanguageId() : null;
        setTimeout(() => onDetect({ language: langId }), 100);
      }
    } catch (e) {}

    // mouse move -> line hover
    const mm = editor.onMouseMove((ev) => {
      if (!ev || !ev.target) return;
      const pos = ev.target.position;
      if (pos && pos.lineNumber) {
        const ln = pos.lineNumber;
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = setTimeout(() => {
          if (typeof onLineHover === "function") onLineHover(ln);
          if (window && typeof window.showHoverLine === "function") window.showHoverLine(ln);
        }, 40);
      } else {
        if (typeof onLineOut === "function") onLineOut();
        if (window && typeof window.showHoverLine === "function") window.showHoverLine(null);
      }
    });

    const ml = editor.onMouseLeave(() => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (typeof onLineOut === "function") onLineOut();
      if (window && typeof window.showHoverLine === "function") window.showHoverLine(null);
    });

    const changeDisposable = editor.onDidChangeModelContent(() => {
      const current = editor.getValue();
      if (typeof setCode === "function") setCode(current);

      try {
        const model = editor.getModel();
        const langId = model && model.getLanguageId ? model.getLanguageId() : null;
        if (onDetect) {
          if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
          hoverTimeoutRef.current = setTimeout(() => {
            onDetect({ language: langId });
          }, 200);
        }
      } catch (e) {}
    });

    editor.onDidDispose(() => {
      mm.dispose && mm.dispose();
      ml.dispose && ml.dispose();
      changeDisposable.dispose && changeDisposable.dispose();
    });
  }

  useImperativeHandle(
    ref,
    () => ({
      highlightLine: (n) => {
        if (!editorRef.current || !monacoRef.current || !n) return;
        const start = n;
        const newDec = [
          {
            range: new monacoRef.current.Range(start, 1, start, 1),
            options: {
              isWholeLine: true,
              className: "my-line-highlight",
              linesDecorationsClassName: "my-line-gutter"
            }
          }
        ];
        decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, newDec);
        try { editorRef.current.revealLineInCenter(start); } catch (e) {}
      },
      clearHighlight: () => {
        if (!editorRef.current) return;
        decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
      }
    }),
    []
  );

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    if (!highlightLine) {
      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, []);
    } else {
      const start = highlightLine;
      const newDec = [
        {
          range: new monacoRef.current.Range(start, 1, start, 1),
          options: { isWholeLine: true, className: "my-line-highlight", linesDecorationsClassName: "my-line-gutter" }
        }
      ];
      decorationsRef.current = editorRef.current.deltaDecorations(decorationsRef.current, newDec);
      try { editorRef.current.revealLineInCenter(start); } catch (e) {}
    }
  }, [highlightLine]);

  const handleChange = useCallback((val) => {
    if (typeof setCode === "function") setCode(val);
  }, [setCode]);

  return (
    <div className="editor-wrap">
      <div className="monaco-container" style={{ height: "100%" }}>
        <Editor
          height="100%"
          defaultLanguage="python"
          value={code}
          theme="vs-dark"
          onChange={handleChange}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            lineNumbers: "on",
            fontSize: 14,
            wordWrap: "off",
            automaticLayout: true,
            overviewRulerLanes: 0,
            scrollBeyondLastLine: false
          }}
        />
      </div>

      {/* local highlight styles (kept inline so Monaco classes apply) */}
      <style>{`
        .my-line-highlight { background: rgba(255, 120, 80, 0.08) !important; }
        .my-line-gutter { background: rgba(255, 120, 80, 0.12) !important; }
      `}</style>
    </div>
  );
});

export default CodeEditor;
