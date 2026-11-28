import { Suspense } from "react";
import { connection } from "next/server";
import { listValidatedProblems } from "@/core/problems";
import { getDb } from "@/server/db";
import { FeedContextRail, FeedList, FeedSkeleton, FeedTabs } from "../feed";
import { people } from "../problems/labels";

async function ValidatedFeed({ searchParams }: { searchParams: PageProps<"/validated">["searchParams"] }) {
  await connection(); // per-request data; see the note on the Latest feed
  const { cursor } = await searchParams;
  const page = await listValidatedProblems(await getDb(), { cursor: typeof cursor === "string" ? cursor : null });
  const { validated_min_people: minPeople, validated_min_written: minWritten } = page.settings;
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-emerald-border bg-emerald-soft px-4 py-3 text-xs leading-relaxed text-emerald-signal">
        Problems that at least {people(minPeople)} {minPeople === 1 ? "faces" : "face"}, with at least {minWritten} of
        them sharing their experience.
      </div>
      <FeedList page={page} basePath="/validated" empty="No Validated problems yet." />
    </div>
  );
}

export default function ValidatedPage({ searchParams }: PageProps<"/validated">) {
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
            <span className="rounded border border-emerald-border bg-emerald-soft px-2 py-0.5 font-semibold text-emerald-signal">
              Peer-Verified Registry
            </span>
            <span className="text-ink-subtle">·</span>
            <span className="text-ink-muted">Corroborated Friction</span>
          </div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-4xl">Validated problems</h1>
        </div>
        <FeedTabs current="validated" />
      </section>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense fallback={<FeedSkeleton />}>
            <ValidatedFeed searchParams={searchParams} />
          </Suspense>
        </div>
        <FeedContextRail />
      </div>
    </div>
  );
}
