import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProblem } from "@/core/problems";
import { getSignedInUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { ProblemMeta, TagList } from "../problem-card";

async function ProblemDetail({ params }: { params: PageProps<"/problems/[id]">["params"] }) {
  const user = await getSignedInUser(); // also marks this as per-request
  const { id } = await params;
  const problem = await getProblem(await getDb(), id);
  if (!problem) notFound();
  const isAuthor = user?.id === problem.author.id;

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{problem.title}</h1>
        <ProblemMeta problem={problem} />
        <TagList tags={problem.tags} />
      </header>

      <p className="whitespace-pre-line">{problem.description}</p>

      <dl className="space-y-4">
        <div>
          <dt className="font-medium">Who experiences it</dt>
          <dd className="opacity-90">{problem.whoExperiences}</dd>
        </div>
        <div>
          <dt className="font-medium">What people do about it today</dt>
          <dd className="whitespace-pre-line opacity-90">{problem.workaround ?? "Nothing yet."}</dd>
        </div>
      </dl>

      {isAuthor && (
        <Link
          href={`/problems/${problem.id}/edit`}
          className="inline-block rounded-full border border-black/15 px-5 py-2 text-sm font-medium dark:border-white/20"
        >
          Edit problem
        </Link>
      )}
    </article>
  );
}

export default function ProblemPage({ params }: PageProps<"/problems/[id]">) {
  return (
    <Suspense fallback={<p className="opacity-60">Loading problem…</p>}>
      <ProblemDetail params={params} />
    </Suspense>
  );
}
