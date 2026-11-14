import { Suspense } from "react";
import { connection } from "next/server";
import { listTrendingProblems, TRENDING_WINDOW_DAYS } from "@/core/trending";
import { getDb } from "@/server/db";
import { FeedList, FeedTabs } from "../feed";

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
      <h1 className="text-2xl font-bold sm:text-3xl">Trending problems</h1>
      <FeedTabs current="trending" />
      <p className="text-sm opacity-70">
        What the community is active on in the last {TRENDING_WINDOW_DAYS} days. Newer activity counts for more.
      </p>
      <Suspense fallback={<p className="opacity-60">Loading problems…</p>}>
        <TrendingFeed />
      </Suspense>
    </div>
  );
}
