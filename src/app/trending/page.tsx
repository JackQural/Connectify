import { Suspense } from "react";
import { connection } from "next/server";
import { listTrendingProblems, TRENDING_WINDOW_DAYS } from "@/core/trending";
import { getDb } from "@/server/db";
import { FeedContextRail, FeedList, FeedSkeleton, FeedTabs } from "../feed";

async function TrendingFeed() {
  await connection(); // scores depend on the current time, so never prerender this
  const problems = await listTrendingProblems(await getDb());
  return (
    <FeedList
      page={{ problems, nextCursor: null }}
      basePath="/trending"
      empty={`Nothing is trending yet. Problems people face in the last ${TRENDING_WINDOW_DAYS} days show up here.`}
    />
  );
}

export default function TrendingPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
            <span className="rounded border border-amber-border bg-amber-soft px-2 py-0.5 font-semibold text-amber-signal">
              {TRENDING_WINDOW_DAYS}-Day Resonance
            </span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-muted">Velocity Ranking</span>
          </div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-4xl">Trending problems</h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            What the community is active on in the last {TRENDING_WINDOW_DAYS} days. Newer activity counts for more.
          </p>
        </div>
        <FeedTabs current="trending" />
      </section>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense fallback={<FeedSkeleton />}>
            <TrendingFeed />
          </Suspense>
        </div>
        <FeedContextRail />
      </div>
    </div>
  );
}
