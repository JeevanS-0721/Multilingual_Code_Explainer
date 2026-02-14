import React from "react";

export default function FlameButton({ children, onClick, className = "", disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flame-btn ${className}`}
      aria-disabled={disabled}
    >
      {children}
    </button>
  );
}
