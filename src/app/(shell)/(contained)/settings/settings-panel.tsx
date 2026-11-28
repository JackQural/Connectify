"use client";

import Link from "next/link";
import { ArrowRightIcon, MoonIcon, SunIcon } from "@/components/icons";

export function SettingsPanel() {
  const applyTheme = (next: "light" | "dark") => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("cx-theme", next);
    } catch {
      // Ignore storage failures.
    }
  };

  return (
    <div className="space-y-6">
      <section className="editorial-card space-y-4 rounded-lg p-5 sm:p-6">
        <div className="border-b border-hairline-subtle pb-3">
          <h2 className="font-headline text-lg font-bold text-ink">Surface Appearance</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Switch between Stitch&apos;s Alexandria Editorial Light paper theme and Obsidian Signal Atelier dark mode.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => applyTheme("light")}
            className="tactile-btn flex items-center gap-3 rounded-lg border border-primary bg-primary-soft p-4 text-left dark:border-hairline dark:bg-surface-low dark:hover:border-hairline-strong"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-amber-signal">
              <SunIcon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Alexandria Editorial</p>
              <p className="font-mono text-[11px] text-ink-subtle">Warm alabaster · Light</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => applyTheme("dark")}
            className="tactile-btn flex items-center gap-3 rounded-lg border border-hairline bg-surface-low p-4 text-left hover:border-hairline-strong dark:border-primary dark:bg-primary-soft"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-hairline bg-surface text-primary">
              <MoonIcon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Obsidian Atelier</p>
              <p className="font-mono text-[11px] text-ink-subtle">Calibrated carbon · Dark</p>
            </div>
          </button>
        </div>
      </section>

      <section className="editorial-card space-y-4 rounded-lg p-5 sm:p-6">
        <div className="border-b border-hairline-subtle pb-3">
          <h2 className="font-headline text-lg font-bold text-ink">Profile &amp; Feed Personalisation</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Manage your skills, interests, and Clan memberships directly from your member record.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/profile/edit"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <span>Edit skills &amp; interests</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/profile"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface-low px-4 py-2 text-xs font-semibold text-ink hover:border-hairline-strong"
          >
            <span>Open My profile</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
