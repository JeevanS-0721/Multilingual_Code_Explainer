import React from "react";

export default function Panel({ title, children }) {
  return (
    <div className="card">
      {title && <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{title}</div>}
      <div className="explain-panel">{children}</div>
    </div>
  );
}
