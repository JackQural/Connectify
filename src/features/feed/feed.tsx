import Link from "next/link";
import { ArrowRightIcon, ChevronDownIcon, ClockIcon, FlameIcon, InboxIcon, OrbitIcon, ShieldCheckIcon, UsersIcon } from "lucide-react";
import type { FeedPage } from "@/core/problems";
import { Button } from "@/ui/button";
import { cn } from "@/ui/cn";
import { EmptyState } from "@/ui/layout";
import { ProblemCard, ProblemCardSkeleton } from "@/features/problems/problem-card";

const TABS = [
  { id: "latest", label: "Latest", href: "/", icon: ClockIcon },
  { id: "trending", label: "Trending", href: "/trending", icon: FlameIcon },
  { id: "validated", label: "Validated", href: "/validated", icon: ShieldCheckIcon },
] as const;

export type FeedTab = (typeof TABS)[number]["id"];

/** Segmented control switching between the three public feeds. */
export function FeedTabs({ current, className }: { current: FeedTab; className?: string }) {
  return (
    <nav aria-label="Feed" className={cn("inline-flex items-center gap-1 rounded-lg bg-muted p-1", className)}>
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === current;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
              active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className={cn("size-4", active && "text-primary")} aria-hidden="true" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Title row shared by the three feeds: heading + description on the left, tabs on the right. */
export function FeedHeader({
  title,
  description,
  current,
  level = 1,
}: {
  title: string;
  description: React.ReactNode;
  current: FeedTab;
  /** 2 when the feed is a section of a page that already has its own <h1> (the home page). */
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <header className="flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between">
      <div className="grid gap-2">
        <Heading className="display text-[clamp(2.5rem,5vw,3.75rem)] lowercase">{title}</Heading>
        <p className="max-w-xl text-[15px] text-muted-foreground text-pretty">{description}</p>
      </div>
      <FeedTabs current={current} className="self-start md:self-auto" />
    </header>
  );
}

/** Two-column feed body: the list, and a rail that explains how the community works. */
export function FeedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0">{children}</div>
      <FeedRail />
    </div>
  );
}

/** One page of a feed, with a link to the next (older) page. */
export function FeedList({ page, basePath, empty }: { page: FeedPage; basePath: string; empty: string }) {
  if (page.problems.length === 0) {
    return (
      <EmptyState
        icon={<InboxIcon />}
        title={empty}
        description="Problems shared here are public, so anyone can find them and say they face them too."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/problems/new">Post the first problem</Link>
          </Button>
        }
      />
    );
  }
  return (
    <div className="grid gap-4">
      {page.problems.map((p) => (
        <ProblemCard key={p.id} problem={p} />
      ))}
      {page.nextCursor && (
        <Button asChild variant="outline" className="mt-2 w-full">
          <Link href={`${basePath}?cursor=${page.nextCursor}`}>
            Older problems <ChevronDownIcon />
          </Link>
        </Button>
      )}
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div className="grid gap-4">
      {[0, 1, 2].map((n) => (
        <ProblemCardSkeleton key={n} />
      ))}
    </div>
  );
}

function FeedRail() {
  return (
    <aside className="grid gap-4 lg:sticky lg:top-20">
      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-sm font-semibold">How it works</h2>
        <ol className="mt-3 grid gap-3 text-sm text-muted-foreground">
          {[
            { icon: InboxIcon, text: "Someone posts a problem they face." },
            { icon: UsersIcon, text: "Others click “I face this too” and share their story." },
            { icon: ShieldCheckIcon, text: "Enough people and stories make it Validated." },
          ].map(({ icon: Icon, text }, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Icon className="size-3.5" aria-hidden="true" />
              </span>
              <span className="pt-0.5">{text}</span>
            </li>
          ))}
        </ol>
        <Link href="/methodology" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Read the rules <ArrowRightIcon className="size-3.5" />
        </Link>
      </section>

      <section className="overflow-hidden rounded-xl border bg-gradient-to-br from-accent to-card p-5">
        <h2 className="text-sm font-semibold">Solve it together</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Form a Clan to open private Rooms with chat, files and a task board for each problem.
        </p>
        <div className="mt-4 grid gap-2">
          <Button asChild size="sm">
            <Link href="/clans">
              <UsersIcon /> Browse Clans
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/universe">
              <OrbitIcon /> Explore the Universe
            </Link>
          </Button>
        </div>
      </section>
    </aside>
  );
}
