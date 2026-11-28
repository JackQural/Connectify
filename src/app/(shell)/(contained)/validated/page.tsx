import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ShieldCheckIcon } from "lucide-react";
import { listValidatedProblems } from "@/core/problems";
import { FeedHeader, FeedLayout, FeedList, FeedSkeleton } from "@/features/feed/feed";
import { people } from "@/features/problems/labels";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Validated" };

async function ValidatedFeed({ searchParams }: { searchParams: PageProps<"/validated">["searchParams"] }) {
  await connection(); // per-request data; see the note on the Latest feed
  const { cursor } = await searchParams;
  const page = await listValidatedProblems(await getDb(), { cursor: typeof cursor === "string" ? cursor : null });
  const { validated_min_people: minPeople, validated_min_written: minWritten } = page.settings;
  return (
    <div className="grid gap-4">
      <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Problems that at least {people(minPeople)} {minPeople === 1 ? "faces" : "face"}, with at least {minWritten} of
          them sharing their experience.
        </p>
      </div>
      <FeedList page={page} basePath="/validated" empty="No Validated problems yet." />
    </div>
  );
}

export default function ValidatedPage({ searchParams }: PageProps<"/validated">) {
  return (
    <div className="grid gap-8">
      <FeedHeader
        current="validated"
        title="Validated"
        description="Problems the community has confirmed are real and shared by many people."
      />
      <FeedLayout>
        <Suspense fallback={<FeedSkeleton />}>
          <ValidatedFeed searchParams={searchParams} />
        </Suspense>
      </FeedLayout>
    </div>
  );
}
