import Link from "next/link";
import type { FeedPage } from "@/core/problems";
import { ProblemCard } from "./problems/problem-card";

const TABS = [
  { id: "latest", label: "Latest", href: "/" },
  { id: "trending", label: "Trending", href: "/trending" },
  { id: "validated", label: "Validated", href: "/validated" },
] as const;

export type FeedTab = (typeof TABS)[number]["id"];

export function FeedTabs({ current }: { current: FeedTab }) {
  return (
    <nav aria-label="Feed" className="flex gap-6 border-b border-black/10 dark:border-white/15">
      {TABS.map((tab) =>
        tab.id === current ? (
          <span key={tab.id} aria-current="page" className="-mb-px border-b-2 border-foreground pb-2 font-medium">
            {tab.label}
          </span>
        ) : (
          <Link key={tab.id} href={tab.href} className="pb-2 opacity-70 hover:opacity-100">
            {tab.label}
          </Link>
        ),
      )}
    </nav>
  );
}

/** One page of a feed, with a link to the next (older) page. */
export function FeedList({ page, basePath, empty }: { page: FeedPage; basePath: string; empty: string }) {
  if (page.problems.length === 0) return <p className="py-8 text-center opacity-70">{empty}</p>;
  return (
    <div className="space-y-4">
      {page.problems.map((p) => (
        <ProblemCard key={p.id} problem={p} />
      ))}
      {page.nextCursor && (
        <Link
          href={`${basePath}?cursor=${page.nextCursor}`}
          className="block text-center font-medium underline-offset-4 hover:underline"
        >
          Older problems
        </Link>
      )}
    </div>
  );
}
