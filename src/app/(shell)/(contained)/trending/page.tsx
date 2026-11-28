import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { listTrendingProblems, TRENDING_WINDOW_DAYS } from "@/core/trending";
import { FeedHeader, FeedLayout, FeedList, FeedSkeleton } from "@/features/feed/feed";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Trending" };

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
    <div className="grid gap-8">
      <FeedHeader
        current="trending"
        title="Trending"
        description={`What the community is most active on in the last ${TRENDING_WINDOW_DAYS} days. Newer activity counts for more.`}
      />
      <FeedLayout>
        <Suspense fallback={<FeedSkeleton />}>
          <TrendingFeed />
        </Suspense>
      </FeedLayout>
    </div>
  );
}
