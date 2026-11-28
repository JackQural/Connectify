"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  BookIcon,
  ClansIcon,
  CloseIcon,
  FlameIcon,
  PlusIcon,
  RadarIcon,
  SearchIcon,
  SensorsIcon,
  TrophyIcon,
  TuneIcon,
  UserIcon,
  VerifiedIcon,
} from "./icons";

type PaletteItem = {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  group: string;
  icon: React.ReactNode;
};

const ITEMS: PaletteItem[] = [
  {
    id: "latest",
    label: "Latest Problems",
    subtitle: "Newest empirical problem reports",
    href: "/",
    group: "Feeds",
    icon: <SensorsIcon className="h-4 w-4 text-primary" />,
  },
  {
    id: "universe",
    label: "Problem Universe",
    subtitle: "Interactive 3D constellation & topic map",
    href: "/universe",
    group: "Feeds",
    icon: <RadarIcon className="h-4 w-4 text-primary" />,
  },
  {
    id: "trending",
    label: "Trending Problems",
    subtitle: "Highest 7-day resonance activity",
    href: "/trending",
    group: "Feeds",
    icon: <FlameIcon className="h-4 w-4 text-amber-signal" />,
  },
  {
    id: "validated",
    label: "Validated Registry",
    subtitle: "Peer-confirmed shared problems",
    href: "/validated",
    group: "Feeds",
    icon: <VerifiedIcon className="h-4 w-4 text-emerald-signal" />,
  },
  {
    id: "clans",
    label: "Clans & Circles",
    subtitle: "Browse collaborative solving teams",
    href: "/clans",
    group: "Workspace",
    icon: <ClansIcon className="h-4 w-4 text-primary" />,
  },
  {
    id: "bounties",
    label: "Open Bounties",
    subtitle: "High-impact and active Clan challenges",
    href: "/bounties",
    group: "Workspace",
    icon: <TrophyIcon className="h-4 w-4 text-amber-signal" />,
  },
  {
    id: "methodology",
    label: "Methodology",
    subtitle: "Validation quorum, weights, and Clan rules",
    href: "/methodology",
    group: "Telemetry",
    icon: <BookIcon className="h-4 w-4 text-ink-muted" />,
  },
  {
    id: "settings",
    label: "Settings",
    subtitle: "Theme, preferences, and thresholds",
    href: "/settings",
    group: "Telemetry",
    icon: <TuneIcon className="h-4 w-4 text-ink-muted" />,
  },
  {
    id: "post",
    label: "Post a problem",
    subtitle: "Submit a new structured problem dossier",
    href: "/problems/new",
    group: "Actions",
    icon: <PlusIcon className="h-4 w-4 text-vermilion" />,
  },
  {
    id: "new-clan",
    label: "Create a Clan",
    subtitle: "Start a new collaborative solving group",
    href: "/clans/new",
    group: "Actions",
    icon: <ClansIcon className="h-4 w-4 text-emerald-signal" />,
  },
  {
    id: "profile",
    label: "My profile",
    subtitle: "Skills, interests, and Clan memberships",
    href: "/profile",
    group: "Account",
    icon: <UserIcon className="h-4 w-4 text-ink-muted" />,
  },
];

export function CommandSearchTrigger() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter((item) => item.label.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q));
  }, [query]);

  const openPalette = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => {
          if (!v) {
            setQuery("");
            setActiveIndex(0);
          }
          return !v;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(id);
    }
  }, [open]);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={openPalette}
        className="tactile-btn flex h-8 flex-1 items-center gap-2 rounded-md border border-hairline bg-surface-low px-3 text-left text-xs text-ink-subtle hover:border-hairline-strong hover:text-ink-muted sm:max-w-xs"
      >
        <SearchIcon className="h-3.5 w-3.5 shrink-0" />
        <span className="flex-1 truncate">Quick jump across Connectify…</span>
        <kbd className="hidden rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted sm:inline-block">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div
            className="animate-atelier-in w-full max-w-lg overflow-hidden rounded-xl border border-hairline-strong bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-hairline px-3.5 py-3">
              <SearchIcon className="h-4 w-4 shrink-0 text-primary" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
                  } else if (e.key === "Enter" && filtered[activeIndex]) {
                    e.preventDefault();
                    navigate(filtered[activeIndex].href);
                  }
                }}
                placeholder="Jump to feed, clans, post a problem, or profile…"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
                className="rounded p-1 text-ink-subtle hover:bg-surface-low hover:text-ink"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <ul className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <li className="px-3 py-6 text-center text-xs text-ink-subtle">No matching destinations.</li>
              ) : (
                filtered.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigate(item.href)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        idx === activeIndex ? "bg-surface-low text-ink" : "text-ink-muted hover:bg-surface-low/60"
                      }`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface">
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink">{item.label}</span>
                        <span className="block truncate text-xs text-ink-subtle">{item.subtitle}</span>
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">{item.group}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 text-ink-subtle" />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
