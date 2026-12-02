"use client";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  };
  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Chuyển sang nền sáng" : "Chuyển sang nền tối"}
      title={dark ? "Nền sáng" : "Nền tối"}
      className="grid size-11 place-items-center rounded-md border border-border text-muted transition hover:border-foreground/50 hover:text-foreground active:scale-95"
    >
      {dark ? "☀" : "☾"}
    </button>
  );
}
