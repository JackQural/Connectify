import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listAttachments } from "@/core/attachments";
import { clansOf } from "@/core/clans";
import { listComments } from "@/core/comments";
import { getContributionSummary } from "@/core/contributions";
import { getProblem } from "@/core/problems";
import { clansWorkingOn } from "@/core/rooms";
import { getSignedInUser } from "@/server/auth";
import { signInUrl, welcomeUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { openRoomAction } from "../../clans/rooms-actions";
import { contributeAction, withdrawContributionAction } from "../actions";
import { facingText, formatDate } from "../labels";
import { ProblemMeta, StatusBadge, TagList, ValidatedBadge } from "../problem-card";
import { AttachmentList } from "./attachment-list";
import { CommentForm, CommentItem } from "./comments";
import { ContributionForm } from "./contribution-form";
import { OpenRoomForm } from "./open-room-form";

async function ProblemDetail({ params }: { params: PageProps<"/problems/[id]">["params"] }) {
  const user = await getSignedInUser(); // also marks this as per-request
  const { id } = await params;
  const db = await getDb();
  const [problem, contributions, working, myClans, comments, attachments] = await Promise.all([
    getProblem(db, id),
    getContributionSummary(db, id, user?.id ?? null),
    clansWorkingOn(db, id),
    user ? clansOf(db, user.id) : Promise.resolve([]),
    listComments(db, id),
    listAttachments(db, id),
  ]);
  if (!problem) notFound();
  const isAuthor = user?.id === problem.author.id;
  const here = `/problems/${problem.id}`;
  // Someone who signed in but skipped onboarding is asked to finish it before posting anything here.
  const needsOnboarding = Boolean(user && !user.onboardedAt);
  // Clans I own that have not opened a Room for this Problem yet.
  const alreadyWorking = new Set(working.map((w) => w.id));
  const canOpenWith = myClans.filter((c) => c.role === "owner" && !alreadyWorking.has(c.id));
  const myClanIds = new Set(myClans.map((c) => c.id));

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{problem.title}</h1>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={problem.status} />
          {problem.validated && <ValidatedBadge />}
        </div>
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

      {(attachments.length > 0 || isAuthor) && (
        <section aria-labelledby="attachments-heading" className="space-y-3">
          <h2 id="attachments-heading" className="font-medium">
            Attachments
          </h2>
          {attachments.length > 0 ? (
            <AttachmentList problemId={problem.id} attachments={attachments} />
          ) : (
            <p className="text-sm opacity-70">No screenshots, documents or links yet.</p>
          )}
          {isAuthor && (
            <Link href={`/problems/${problem.id}/edit#attachments`} className="inline-block text-sm underline underline-offset-4">
              Add or remove attachments
            </Link>
          )}
        </section>
      )}

      {isAuthor && (
        <Link
          href={`/problems/${problem.id}/edit`}
          className="inline-block rounded-full border border-black/15 px-5 py-2 text-sm font-medium dark:border-white/20"
        >
          Edit problem
        </Link>
      )}

      <section aria-labelledby="clans-heading" className="space-y-3 border-t border-black/10 pt-6 dark:border-white/15">
        <h2 id="clans-heading" className="text-xl font-bold">
          Clans working on this
        </h2>
        {working.length === 0 ? (
          <p className="text-sm opacity-70">No Clan has picked this up yet.</p>
        ) : (
          <ul aria-label="Clans working on this" className="space-y-2">
            {working.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center gap-2">
                <Link href={`/clans/${w.slug}`} className="font-medium underline-offset-4 hover:underline">
                  {w.name}
                </Link>
                <span className="text-sm opacity-70">is working on this</span>
                {myClanIds.has(w.id) && (
                  <Link href={`/clans/${w.slug}/rooms/${w.roomId}`} className="text-sm underline underline-offset-4">
                    Open the Room
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
        {canOpenWith.length > 0 && <OpenRoomForm action={openRoomAction.bind(null, problem.id)} clans={canOpenWith} />}
      </section>

      <section aria-labelledby="contributions-heading" className="space-y-4 border-t border-black/10 pt-6 dark:border-white/15">
        <h2 id="contributions-heading" className="text-xl font-bold">
          {/* Same author-excluding count that decides the Validated badge. */}
          {facingText(problem.facingCount)}
        </h2>

        {!user ? (
          <Link href={signInUrl(here)} className="inline-block font-medium underline underline-offset-4">
            Sign in to say you face this too
          </Link>
        ) : needsOnboarding ? (
          <FinishSetupLink here={here} />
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

      <section aria-labelledby="comments-heading" className="space-y-4 border-t border-black/10 pt-6 dark:border-white/15">
        <h2 id="comments-heading" className="text-xl font-bold">
          {comments.length === 1 ? "1 comment" : `${comments.length} comments`}
        </h2>
        {comments.length > 0 && (
          <ul aria-label="Comments" className="space-y-3">
            {comments.map((c) => (
              <CommentItem key={`${c.id}:${c.editedAt?.getTime() ?? 0}`} comment={c} mine={c.author.id === user?.id} />
            ))}
          </ul>
        )}
        {!user ? (
          <Link href={signInUrl(here)} className="inline-block font-medium underline underline-offset-4">
            Sign in to comment
          </Link>
        ) : needsOnboarding ? (
          <FinishSetupLink here={here} />
        ) : (
          <CommentForm problemId={problem.id} />
        )}
      </section>
    </article>
  );
}

function FinishSetupLink({ here }: { here: string }) {
  return (
    <Link href={welcomeUrl(here)} className="inline-block font-medium underline underline-offset-4">
      Finish setting up your profile to join in
    </Link>
  );
}

export default function ProblemPage({ params }: PageProps<"/problems/[id]">) {
  return (
    <Suspense fallback={<p className="opacity-60">Loading problem…</p>}>
      <ProblemDetail params={params} />
    </Suspense>
  );
}
