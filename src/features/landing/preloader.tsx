"use client";

import { useEffect, useRef } from "react";

/**
 * A short branded intro: a counter runs to 100 and the curtain wipes up. It never blocks clicks
 * (pointer-events: none) and only shows when the head script (`introInitScript` in
 * shell/head-scripts.ts) asked for it, which happens on the first landing visit of a session.
 */
export function Preloader() {
  const curtainRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const curtain = curtainRef.current;
    if (root.dataset.intro !== "1" || !curtain) return;
    const start = performance.now();
    let frame = 0;
    let timer = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      if (countRef.current) countRef.current.textContent = String(Math.round(100 * (1 - Math.pow(1 - t, 3))));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      curtain.style.transform = "translateY(-100%)";
      timer = window.setTimeout(() => delete root.dataset.intro, 750);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      delete root.dataset.intro;
    };
  }, []);

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="intro-curtain pointer-events-none fixed inset-0 z-[100] hidden items-end justify-between bg-[#ef572b] p-6 text-[#121110] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] sm:p-10"
    >
      <span className="font-display text-[clamp(2.5rem,8vw,6rem)] leading-none font-black tracking-tight lowercase">connectify</span>
      <span className="font-display text-[clamp(2.5rem,8vw,6rem)] leading-none font-black tabular-nums">
        <span ref={countRef}>0</span>
      </span>
    </div>
  );
}
