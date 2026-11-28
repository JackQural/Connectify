"use client";

import { MoonIcon, SunIcon } from "./icons";

export function ThemeToggle() {
  const toggle = () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("cx-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      title="Toggle Editorial Light / Obsidian Dark"
      className="tactile-btn flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-surface text-ink-muted hover:border-hairline-strong hover:text-ink cursor-pointer"
    >
      <SunIcon className="hidden h-4 w-4 text-amber-signal dark:block" />
      <MoonIcon className="block h-4 w-4 dark:hidden" />
    </button>
  );
}
