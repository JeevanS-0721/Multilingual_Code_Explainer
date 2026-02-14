import React from "react";

export default function FeatureCard({ title, desc }) {
  return (
    <div className="feature-card card">
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>
      <div style={{ color: "var(--muted)", fontSize: 14 }}>{desc}</div>
    </div>
  );
}
