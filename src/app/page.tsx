import { Suspense } from "react";
import { connection } from "next/server";
import { listClans } from "@/core/clans";
import { listLatestProblems } from "@/core/problems";
import { getDb } from "@/server/db";
import { FeedContextRail, FeedList, FeedSkeleton, FeedTabs } from "./feed";
import { Universe3DWorkspace } from "./universe/universe-3d";

async function HomeWorkspace({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  // Needed even though searchParams is awaited: the database driver reads the clock, and
  // without this Next.js tries to prerender the feed and reports "Date.now() while prerendering".
  await connection();
  const { cursor } = await searchParams;
  const db = await getDb();
  const [page, clans] = await Promise.all([
    listLatestProblems(db, { cursor: typeof cursor === "string" ? cursor : null }),
    listClans(db),
  ]);

  return (
    <div className="space-y-8">
      {/* Primary 3D Topological Problem Universe Home Screen */}
      <Universe3DWorkspace problems={page.problems} clanCount={clans.length} mode="home" />

      {/* Editorial Problem Monographs Stream Below */}
      <div id="feed-stream" className="mx-auto w-full max-w-[1160px] space-y-6 px-4 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
              <span className="rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-semibold text-primary">
                Active Problem Monographs
              </span>
              <span className="text-ink-subtle">·</span>
              <span className="text-ink-muted">Public Friction Stream</span>
            </div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Real problems. Solved together.
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Share problems you face, find people who face them too, and team up in Clans to build lasting fixes.
            </p>
          </div>
          <FeedTabs current="latest" />
        </section>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <FeedList page={page} basePath="/" empty="No problems yet. Be the first to post one." />
          </div>
          <FeedContextRail />
        </div>
      </div>
    </div>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <div className="h-[540px] w-full bg-[#09090B]" />
          <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
            <FeedSkeleton />
          </div>
        </div>
      }
    >
      <HomeWorkspace searchParams={searchParams} />
    </Suspense>
  );
}
