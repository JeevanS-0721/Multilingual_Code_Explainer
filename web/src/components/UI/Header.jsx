import { Link, useLocation } from "react-router-dom";
import ThemeToggle from "../Layout/ThemeToggle";
import Logo from "./Logo";

export default function Header({ title = "Multilingual Code Explainer" }) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <header className="app-header">
      {/* Left: Brand */}
      <div className="brand">
        <Logo />
        <div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            Explain code in multiple languages
          </div>
        </div>
      </div>

      {/* Right: Controls */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        
        {/* Language selector ONLY for App page */}
        {!isHome && (
          <select
            className="ghost-btn"
            defaultValue="en"
            id="ui-lang"
            style={{ padding: "6px 8px" }}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="te">తెలుగు</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="ta">தமிழ்</option>
          </select>
        )}

        {/* Theme toggle (works globally) */}
        <ThemeToggle />

        {/* Navigation */}
        <Link to="/" className="ghost-btn" style={{ textDecoration: "none" }}>
          Home
        </Link>
        <Link to="/app" className="ghost-btn" style={{ textDecoration: "none" }}>
          App
        </Link>
      </div>
    </header>
  );
}
