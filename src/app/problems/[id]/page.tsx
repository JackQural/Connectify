import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContributionSummary } from "@/core/contributions";
import { getProblem } from "@/core/problems";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { contributeAction, withdrawContributionAction } from "../actions";
import { facingText, formatDate } from "../labels";
import { ProblemMeta, TagList, ValidatedBadge } from "../problem-card";
import { ContributionForm } from "./contribution-form";

async function ProblemDetail({ params }: { params: PageProps<"/problems/[id]">["params"] }) {
  const user = await getSignedInUser(); // also marks this as per-request
  const { id } = await params;
  const db = await getDb();
  const [problem, contributions] = await Promise.all([
    getProblem(db, id),
    getContributionSummary(db, id, user?.id ?? null),
  ]);
  if (!problem) notFound();
  const isAuthor = user?.id === problem.author.id;

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{problem.title}</h1>
        {problem.validated && (
          <div>
            <ValidatedBadge />
          </div>
        )}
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

      <section aria-labelledby="contributions-heading" className="space-y-4 border-t border-black/10 pt-6 dark:border-white/15">
        <h2 id="contributions-heading" className="text-xl font-bold">
          {/* Same author-excluding count that decides the Validated badge. */}
          {facingText(problem.facingCount)}
        </h2>

        {!user ? (
          <Link href={signInUrl(`/problems/${problem.id}`)} className="inline-block font-medium underline underline-offset-4">
            Sign in to say you face this too
          </Link>
        ) : isAuthor ? (
          <p className="text-sm opacity-70">You posted this problem, so others say whether they face it.</p>
        ) : (
          <ContributionForm
            // Contributing or undoing swaps the form, which also clears any old error message.
            key={contributions.mine ? "contributed" : "not-contributed"}
            contribute={contributeAction.bind(null, problem.id)}
            withdraw={withdrawContributionAction.bind(null, problem.id)}
            mine={contributions.mine}
          />
        )}

        {contributions.experiences.length > 0 && (
          <ul aria-label="Written experiences" className="space-y-3">
            {contributions.experiences.map((e) => (
              <li key={e.id} className="rounded-xl bg-black/[.03] p-4 dark:bg-white/[.06]">
                <p className="whitespace-pre-line">{e.experience}</p>
                <p className="mt-2 text-sm opacity-70">
                  {e.author.name} · {formatDate(e.updatedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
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
