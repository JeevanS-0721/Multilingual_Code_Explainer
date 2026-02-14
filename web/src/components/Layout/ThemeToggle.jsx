// web/src/components/Layout/ThemeToggle.jsx
import React, { useEffect, useState } from "react";

const STORAGE_KEY = "mcex_theme"; // saved as "light" or "dark"

function getPreferredTheme() {
  // 1) check saved preference
  const saved = typeof window !== "undefined" && window.localStorage && localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;

  // 2) fall back to OS preference
  if (typeof window !== "undefined" && window.matchMedia) {
    if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  }

  // default to dark
  return "dark";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => (typeof window !== "undefined" ? getPreferredTheme() : "dark"));

  // ensure document element gets class on mount and when theme changes
  useEffect(() => {
    if (typeof document === "undefined") return;

    const html = document.documentElement;

    // remove both classes first for idempotence
    html.classList.remove("light", "dark");

    // add the chosen class (your CSS uses `.light body { ... }`)
    if (theme === "light") {
      html.classList.add("light");
      html.setAttribute("data-theme", "light");
    } else {
      // dark
      html.classList.add("dark");
      html.setAttribute("data-theme", "dark");
    }

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // ignore if storage blocked
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }

  // simple display text/icons — matches site look and your CSS
  const label = theme === "light" ? "Light" : "Dark";
  const emoji = theme === "light" ? "🌙" : "🌞"; // show sun on dark, moon on light (adjust as you like)

  return (
    <button
      onClick={toggleTheme}
      aria-pressed={theme === "light"}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      className="ghost-btn"
      style={{
        display: "inline-flex",
        gap: 8,
        padding: "6px 10px",
        alignItems: "center"
      }}
    >
      <span style={{ fontSize: 14 }}>{label}</span>
      <span style={{ fontSize: 16 }}>{emoji}</span>
    </button>
  );
}
