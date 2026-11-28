"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandSearchTrigger } from "./command-palette";
import {
  BookIcon,
  ClansIcon,
  FlameIcon,
  HubIcon,
  PlusIcon,
  RadarIcon,
  SensorsIcon,
  TrophyIcon,
  TuneIcon,
  UserIcon,
  VerifiedIcon,
} from "./icons";
import { ThemeToggle } from "./theme-toggle";

const WORKSPACE_NAV = [
  { href: "/", label: "Feed", match: (p: string) => p === "/", icon: SensorsIcon, dot: true },
  { href: "/universe", label: "Problem Universe", match: (p: string) => p.startsWith("/universe"), icon: RadarIcon },
  { href: "/trending", label: "Trending", match: (p: string) => p.startsWith("/trending"), icon: FlameIcon },
  { href: "/validated", label: "Validated", match: (p: string) => p.startsWith("/validated"), icon: VerifiedIcon },
  { href: "/clans", label: "Clans", match: (p: string) => p.startsWith("/clans"), icon: ClansIcon },
  {
    href: "/bounties",
    label: "Open Bounties",
    match: (p: string) => p.startsWith("/bounties"),
    icon: TrophyIcon,
    badge: "Tier 1",
  },
] as const;

const TELEMETRY_NAV = [
  { href: "/methodology", label: "Methodology", match: (p: string) => p.startsWith("/methodology"), icon: BookIcon },
  { href: "/settings", label: "Settings", match: (p: string) => p.startsWith("/settings"), icon: TuneIcon },
] as const;

export function AppShell({
  userSlot,
  children,
}: {
  userSlot: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/universe") {
    return <main className="relative min-h-screen w-full overflow-hidden bg-background text-ink">{children}</main>;
  }

  return (
    <div className="min-h-screen bg-background text-ink">
      {/* Desktop Editorial Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[244px] flex-col justify-between border-r border-hairline bg-surface lg:flex">
        <div className="flex flex-col overflow-y-auto">
          {/* Masthead */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-hairline px-4">
            <Link href="/" className="group flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-primary-border bg-primary-soft text-primary transition-transform group-hover:scale-105">
                <HubIcon className="h-4 w-4" />
              </span>
              <span className="flex flex-col">
                <span className="font-headline text-[15px] font-bold leading-none tracking-tight text-ink">
                  Connectify
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-ink-subtle">
                  Signal Atelier
                </span>
              </span>
            </Link>
            <span className="rounded border border-hairline bg-surface-low px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted">
              v2.4
            </span>
          </div>

          {/* Repository Nav */}
          <div className="px-4 pb-1.5 pt-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-subtle">
              Repository
            </span>
          </div>
          <nav aria-label="Workspace" className="flex flex-col gap-0.5 px-2.5">
            {WORKSPACE_NAV.map((item) => {
              const active = item.match(pathname);
              const ItemIcon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`tactile-btn flex h-8.5 items-center justify-between rounded-md px-2.5 text-[13px] transition-colors ${
                    active
                      ? "border-l-2 border-primary bg-surface-low font-semibold text-primary"
                      : "text-ink-muted hover:bg-surface-low/70 hover:text-ink"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <ItemIcon className={`h-4 w-4 ${active ? "text-primary" : "text-ink-subtle"}`} />
                    <span>{item.label}</span>
                  </span>
                  {"dot" in item && item.dot && (
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="animate-resonance-ring absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                    </span>
                  )}
                  {"badge" in item && item.badge && (
                    <span className="font-mono text-[10px] font-semibold text-amber-signal">{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Telemetry & Protocol Nav */}
          <div className="px-4 pb-1.5 pt-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-subtle">
              Telemetry
            </span>
          </div>
          <nav aria-label="Telemetry" className="flex flex-col gap-0.5 px-2.5">
            {TELEMETRY_NAV.map((item) => {
              const active = item.match(pathname);
              const ItemIcon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`tactile-btn flex h-8.5 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors ${
                    active
                      ? "border-l-2 border-primary bg-surface-low font-semibold text-primary"
                      : "text-ink-muted hover:bg-surface-low/70 hover:text-ink"
                  }`}
                >
                  <ItemIcon className={`h-4 w-4 ${active ? "text-primary" : "text-ink-subtle"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Account Nav */}
          <div className="px-4 pb-1.5 pt-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-subtle">
              Member
            </span>
          </div>
          <nav aria-label="Account" className="flex flex-col gap-0.5 px-2.5 pb-4">
            <Link
              href="/profile"
              aria-current={pathname.startsWith("/profile") ? "page" : undefined}
              className={`tactile-btn flex h-8.5 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors ${
                pathname.startsWith("/profile")
                  ? "border-l-2 border-primary bg-surface-low font-semibold text-primary"
                  : "text-ink-muted hover:bg-surface-low/70 hover:text-ink"
              }`}
            >
              <UserIcon className={`h-4 w-4 ${pathname.startsWith("/profile") ? "text-primary" : "text-ink-subtle"}`} />
              <span>My profile</span>
            </Link>
          </nav>
        </div>

        {/* Bottom User Well */}
        <div className="border-t border-hairline bg-surface-low/50 p-3">{userSlot}</div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-[244px]">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-hairline bg-surface/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 lg:hidden">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-primary-border bg-primary-soft text-primary">
                <HubIcon className="h-4 w-4" />
              </span>
              <span className="font-headline text-base font-bold tracking-tight text-ink">Connectify</span>
            </Link>
            <CommandSearchTrigger />
            <div className="hidden items-center gap-2 rounded-full border border-emerald-border bg-emerald-soft px-2.5 py-1 xl:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-signal" />
              <span className="font-mono text-[11px] font-medium text-emerald-signal">Peer Consensus Active</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Link
              href="/problems/new"
              className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-white shadow-xs hover:bg-primary-hover"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              <span>Post a problem</span>
            </Link>
          </div>
        </header>

        {/* Main Viewport */}
        <main
          className={
            pathname === "/"
              ? "w-full flex-1 pb-24 lg:pb-12"
              : "mx-auto w-full max-w-[1160px] flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8"
          }
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-hairline bg-surface/95 px-1 py-1.5 backdrop-blur-md lg:hidden"
      >
        {[
          { href: "/", label: "Feed", match: (p: string) => p === "/", icon: SensorsIcon },
          { href: "/universe", label: "Universe", match: (p: string) => p.startsWith("/universe"), icon: RadarIcon },
          { href: "/clans", label: "Clans", match: (p: string) => p.startsWith("/clans"), icon: ClansIcon },
          { href: "/bounties", label: "Bounties", match: (p: string) => p.startsWith("/bounties"), icon: TrophyIcon },
          { href: "/profile", label: "My profile", match: (p: string) => p.startsWith("/profile"), icon: UserIcon },
        ].map((item) => {
          const active = item.match(pathname);
          const ItemIcon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-md text-[10px] font-medium transition-colors ${
                active ? "text-primary" : "text-ink-subtle hover:text-ink"
              }`}
            >
              <ItemIcon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
