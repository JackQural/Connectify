import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { listLatestProblems } from "@/core/problems";
import { getDb } from "@/server/db";
import { ProblemCard } from "./problems/problem-card";

async function LatestFeed({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  // Needed even though searchParams is awaited: the database driver reads the clock, and
  // without this Next.js tries to prerender the feed and reports "Date.now() while prerendering".
  await connection();
  const { cursor } = await searchParams;
  const page = await listLatestProblems(await getDb(), { cursor: typeof cursor === "string" ? cursor : null });

  if (page.problems.length === 0) {
    return <p className="py-8 text-center opacity-70">No problems yet. Be the first to post one.</p>;
  }
  return (
    <div className="space-y-4">
      {page.problems.map((p) => (
        <ProblemCard key={p.id} problem={p} />
      ))}
      {page.nextCursor && (
        <Link href={`/?cursor=${page.nextCursor}`} className="block text-center font-medium underline-offset-4 hover:underline">
          Older problems
        </Link>
      )}
    </div>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold sm:text-3xl">Real problems. Solved together.</h1>
        <p className="opacity-80">Share problems you face, find people who face them too, and team up to solve them.</p>
        <Link
          href="/problems/new"
          className="inline-block rounded-full bg-foreground px-5 py-2.5 font-medium text-background"
        >
          Post a problem
        </Link>
      </section>

      <nav aria-label="Feed" className="flex gap-4 border-b border-black/10 dark:border-white/15">
        <span aria-current="page" className="-mb-px border-b-2 border-foreground pb-2 font-medium">
          Latest
        </span>
      </nav>

      <Suspense fallback={<p className="opacity-60">Loading problems…</p>}>
        <LatestFeed searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
