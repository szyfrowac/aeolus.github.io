"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

/** Reads the theme the head script already applied, so there is no flash. */
function currentTheme(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
  // Let the colours swap in one frame, then allow transitions again.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // Follow the device setting until the visitor picks a theme themselves.
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    // Re-apply on mount in case React re-rendered <html> after the head script ran.
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    const want: Theme = saved === "light" || saved === "dark" ? saved : mq.matches ? "light" : "dark";
    if (currentTheme() !== want) applyTheme(want);
    setTheme(want);
    const onChange = () => {
      if (localStorage.getItem("theme")) return;
      const next: Theme = mq.matches ? "light" : "dark";
      applyTheme(next);
      setTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const next: Theme = theme === "light" ? "dark" : "light";

  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(next);
        try {
          localStorage.setItem("theme", next);
        } catch {}
        setTheme(next);
      }}
      aria-label={theme ? `Switch to ${next} mode` : "Switch colour theme"}
      title={theme ? `Switch to ${next} mode` : undefined}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-sm text-haze transition-colors hover:bg-bench hover:text-fog ${className}`}
    >
      {/* Before hydration both icons are hidden so the button never shows the wrong one. */}
      {theme === "light" ? <Moon className="h-[18px] w-[18px]" /> : theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <span className="h-[18px] w-[18px]" />}
    </button>
  );
}
