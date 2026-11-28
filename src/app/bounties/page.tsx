import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { listLatestProblems } from "@/core/problems";
import { getDb } from "@/server/db";
import { ArrowRightIcon, ClansIcon, VerifiedIcon } from "@/components/icons";
import { ProblemCard } from "../problems/problem-card";

async function BountiesFeed() {
  await connection();
  const { problems } = await listLatestProblems(await getDb(), { limit: 40 });
  const priority = problems.filter((p) => p.impact === "critical" || p.impact === "high" || p.status === "being_solved");

  return (
    <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        {priority.length === 0 ? (
          <div className="editorial-card editorial-grid-bg space-y-3 rounded-lg px-6 py-12 text-center">
            <p className="font-headline text-base font-semibold text-ink">No high-impact or active-pod problems yet.</p>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-ink-muted">
              High-impact, critical, and Clan-investigated problems automatically surface here for rapid solving.
            </p>
            <div className="pt-2">
              <Link
                href="/clans"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                <ClansIcon className="h-3.5 w-3.5" />
                <span>Browse Clans</span>
              </Link>
            </div>
          </div>
        ) : (
          priority.map((p, idx) => <ProblemCard key={p.id} problem={p} index={idx} />)
        )}
      </div>

      <aside className="space-y-5 lg:col-span-4">
        <div className="editorial-card rounded-lg border-t-2 border-t-amber-signal p-5">
          <div className="mb-3 flex items-center justify-between border-b border-hairline-subtle pb-2.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-signal">
              Tier 1 // Treasure Hunt
            </span>
            <span className="rounded border border-amber-border bg-amber-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-signal">
              ACTIVE
            </span>
          </div>
          <h2 className="font-headline text-base font-bold text-ink">High-Impact &amp; Bounty Track</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Problems marked <strong>High</strong> or <strong>Critical</strong> impact—or already picked up by a Clan
            Room—appear here so solvers can coordinate fast fixes and earn verified recognition.
          </p>
          <div className="mt-4 space-y-2 rounded-md border border-hairline bg-surface-low p-3 font-mono text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Active challenges</span>
              <span className="font-bold text-ink">{priority.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Validated in track</span>
              <span className="font-bold text-emerald-signal">{priority.filter((p) => p.validated).length}</span>
            </div>
          </div>
        </div>

        <div className="editorial-card rounded-lg p-5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-signal">
            <VerifiedIcon className="h-3.5 w-3.5" />
            <span>Team Up</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Open a Room inside your Clan from any Problem Dossier to split work on the Kanban board and share files.
          </p>
          <Link
            href="/clans"
            className="tactile-btn mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-hairline bg-surface-low px-3 py-2 text-xs font-semibold text-ink hover:border-hairline-strong"
          >
            <span>Open Clans Directory</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default function BountiesPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
            <span className="rounded border border-amber-border bg-amber-soft px-2 py-0.5 font-semibold text-amber-signal">
              Tier 1 Registry
            </span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-muted">High-Impact Problems</span>
          </div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-4xl">Open Bounties</h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Prioritized high-impact friction nodes and active Clan solving efforts ready for contributors.
          </p>
        </div>
      </section>

      <Suspense fallback={<div className="shimmer-skeleton h-72 rounded-lg border border-hairline" />}>
        <BountiesFeed />
      </Suspense>
    </div>
  );
}
