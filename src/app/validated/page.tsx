import { Suspense } from "react";
import { connection } from "next/server";
import { listValidatedProblems } from "@/core/problems";
import { getDb } from "@/server/db";
import { FeedList, FeedTabs } from "../feed";
import { people } from "../problems/labels";

async function ValidatedFeed({ searchParams }: { searchParams: PageProps<"/validated">["searchParams"] }) {
  await connection(); // per-request data; see the note on the Latest feed
  const { cursor } = await searchParams;
  const page = await listValidatedProblems(await getDb(), { cursor: typeof cursor === "string" ? cursor : null });
  const { validated_min_people: minPeople, validated_min_written: minWritten } = page.settings;
  return (
    <>
      <p className="text-sm opacity-70">
        Problems that at least {people(minPeople)} {minPeople === 1 ? "faces" : "face"}, with at least {minWritten} of
        them sharing their experience.
      </p>
      <FeedList page={page} basePath="/validated" empty="No Validated problems yet." />
    </>
  );
}

export default function ValidatedPage({ searchParams }: PageProps<"/validated">) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Validated problems</h1>
      <FeedTabs current="validated" />
      <Suspense fallback={<p className="opacity-60">Loading problems…</p>}>
        <ValidatedFeed searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
