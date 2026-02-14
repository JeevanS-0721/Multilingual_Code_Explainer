// web/src/components/Hero/HeroCTAs.jsx
import React from "react";

/**
 * Simple CTA bar used in the hero.
 * Props:
 *  - position: "top" | "bottom" (affects class only)
 *  - onOpenDemo: () => void
 *  - onToggleHighlights: () => void
 *  - onOpenApp: () => void
 *  - showHighlights: boolean
 */
export default function HeroCTAs({
  position = "top",
  onOpenDemo = () => {},
  onToggleHighlights = () => {},
  onOpenApp = () => {},
  showHighlights = false
}) {
  return (
    <div className={`hero-ctas-bar hero-ctas-${position}`}>
      <button
        type="button"
        className="cta-pill cta-demo"
        onClick={onOpenDemo}
        aria-label="Open mini demo"
      >
        Try the mini demo
      </button>

      <button
        type="button"
        className={`cta-link ${showHighlights ? "active" : ""}`}
        onClick={onToggleHighlights}
        aria-pressed={!!showHighlights}
      >
        {showHighlights ? "Hide highlights" : "Show highlights"}
      </button>

      <button
        type="button"
        className="cta-link cta-open-app"
        onClick={onOpenApp}
      >
        Open App
      </button>
    </div>
  );
}
