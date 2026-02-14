import React from "react";

export default function Logo({ className = "brand-logo" }) {
  return (
    <div className={className} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
        <defs>
          <linearGradient id="g1" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ff2d2d" />
            <stop offset="0.6" stopColor="#ff6ea6" />
            <stop offset="1" stopColor="#4fc3ff" />
          </linearGradient>
        </defs>

        <rect rx="12" width="64" height="64" fill="url(#g1)" opacity="0.95" />
        <path d="M38 20c0 0-1.8-1.6-3.8-1.6-2.3 0-3.7 1.4-4.5 3.1-.8 1.7-2.2 4.8-1.3 9.1.95 4.6 6 10.3 6 10.3s2.1-3.8 2.1-6.4c0-3.5 1.5-6.2 3.4-8.5 1.9-2.3 1.6-5.9-0.4-7.9z" fill="#fff" opacity="0.9"/>
        <path d="M33 24c0 0-1-0.9-2.2-0.9-1.3 0-2.1 0.8-2.6 1.7-.5 0.9-1.3 2.4-.8 4.6.6 2.3 3.6 5.1 3.6 5.1s1.3-1.9 1.3-3.2c0-1.8.7-3.1 1.6-4.3 0.9-1.2 0.8-3.1-0.2-4z" fill="#ffecf0" opacity="0.95"/>
      </svg>
    </div>
  );
}
