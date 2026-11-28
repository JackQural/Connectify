import Link from "next/link";
import type { FeedPage } from "@/core/problems";
import { ArrowRightIcon, FlameIcon, SensorsIcon, VerifiedIcon } from "@/components/icons";
import { ProblemCard } from "./problems/problem-card";

const TABS = [
  { id: "latest", label: "Latest", href: "/", icon: SensorsIcon },
  { id: "trending", label: "Trending", href: "/trending", icon: FlameIcon },
  { id: "validated", label: "Validated", href: "/validated", icon: VerifiedIcon },
] as const;

export type FeedTab = (typeof TABS)[number]["id"];

export function FeedTabs({ current }: { current: FeedTab }) {
  return (
    <nav
      aria-label="Feed"
      className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-hairline bg-surface-low p-1"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        return tab.id === current ? (
          <span
            key={tab.id}
            aria-current="page"
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-xs"
          >
            <Icon className="h-3.5 w-3.5 text-primary" />
            {tab.label}
          </span>
        ) : (
          <Link
            key={tab.id}
            href={tab.href}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <Icon className="h-3.5 w-3.5 text-ink-subtle" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** One page of a feed, with a link to the next (older) page. */
export function FeedList({ page, basePath, empty }: { page: FeedPage; basePath: string; empty: string }) {
  if (page.problems.length === 0) {
    return (
      <div className="editorial-card editorial-grid-bg rounded-lg px-6 py-12 text-center">
        <p className="font-headline text-base font-semibold text-ink">{empty}</p>
        <p className="mt-1.5 text-xs text-ink-muted">
          Problems shared here become discoverable to everyone and ready for peer validation.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {page.problems.map((p, idx) => (
        <ProblemCard key={p.id} problem={p} index={idx} />
      ))}
      {page.nextCursor && (
        <div className="pt-2">
          <Link
            href={`${basePath}?cursor=${page.nextCursor}`}
            className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-lg border border-hairline bg-surface py-2.5 font-mono text-xs font-medium text-ink hover:border-hairline-strong"
          >
            <span>Older problems</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {[0, 1, 2].map((n) => (
        <div key={n} className="editorial-card space-y-3 rounded-lg p-6">
          <div className="shimmer-skeleton h-4 w-48 rounded" />
          <div className="shimmer-skeleton h-6 w-3/4 rounded" />
          <div className="shimmer-skeleton h-12 w-full rounded" />
          <div className="flex gap-2">
            <div className="shimmer-skeleton h-5 w-16 rounded" />
            <div className="shimmer-skeleton h-5 w-20 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeedContextRail() {
  return (
    <aside className="space-y-5 lg:col-span-4">
      <div className="editorial-card rounded-lg p-5">
        <div className="mb-3 flex items-center justify-between border-b border-hairline pb-2.5">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-signal">
            <VerifiedIcon className="h-3.5 w-3.5" />
            Validation Standard
          </span>
          <span className="rounded border border-hairline bg-surface-low px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            QUORUM
          </span>
        </div>
        <p className="text-xs leading-relaxed text-ink-muted">
          Problems earn the <strong className="font-semibold text-ink">Validated</strong> seal once enough distinct
          people click <span className="font-medium text-ink">I face this too</span> and share written field accounts.
        </p>
        <div className="mt-4 space-y-2 rounded-md border border-hairline bg-surface-low p-3 font-mono text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Distinct people</span>
            <span className="font-semibold text-ink">10+ required</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Written stories</span>
            <span className="font-semibold text-ink">3+ required</span>
          </div>
        </div>
      </div>

      <div className="editorial-card rounded-lg border-t-2 border-t-primary p-5">
        <h3 className="font-headline text-base font-bold text-ink">Problem Universe &amp; Clans</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          Explore the interactive Problem Constellation map or form a Clan to open private Rooms with chat, files, and
          tasks.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href="/universe"
            className="tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            <span>Open Problem Universe</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/clans"
            className="tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-hairline bg-surface-low px-3 py-2 text-xs font-semibold text-ink hover:border-hairline-strong"
          >
            <span>Explore Clans</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
