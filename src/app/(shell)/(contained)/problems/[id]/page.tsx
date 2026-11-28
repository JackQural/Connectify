import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { listAttachments } from "@/core/attachments";
import { clansOf } from "@/core/clans";
import { listComments } from "@/core/comments";
import { getContributionSummary } from "@/core/contributions";
import { getProblem } from "@/core/problems";
import { clansWorkingOn } from "@/core/rooms";
import { getSignedInUser } from "@/server/auth";
import { signInUrl, welcomeUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { ChevronRightIcon, ClansIcon, EditIcon, ExternalIcon, SensorsIcon, VerifiedIcon } from "@/components/icons";
import { openRoomAction } from "../../clans/rooms-actions";
import { contributeAction, withdrawContributionAction } from "../actions";
import { facingText, formatDate } from "@/features/problems/labels";
import { ProblemMeta, StatusBadge, TagList, ValidatedBadge } from "@/features/problems/problem-card";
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

  const peoplePct = Math.min(100, Math.round((problem.facingCount / 10) * 100));
  const storiesPct = Math.min(100, Math.round((contributions.experiences.length / 3) * 100));

  return (
    <article className="animate-atelier-in space-y-6">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-[11px] text-ink-subtle">
          <Link href="/" className="transition-colors hover:text-primary">
            Corpus Index
          </Link>
          <ChevronRightIcon className="h-3 w-3" />
          <span className="rounded border border-primary-border bg-primary-soft px-1.5 py-0.5 font-semibold text-primary">
            DOSSIER #{problem.id.slice(0, 6).toUpperCase()}
          </span>
        </nav>

        {isAuthor && (
          <Link
            href={`/problems/${problem.id}/edit`}
            className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-md border border-hairline bg-surface px-3 text-xs font-medium text-ink hover:border-hairline-strong"
          >
            <EditIcon className="h-3.5 w-3.5 text-ink-muted" />
            <span>Edit problem</span>
          </Link>
        )}
      </div>

      {/* 2-Column Asymmetric Layout */}
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Main Dossier Column */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={problem.status} />
              {problem.validated && <ValidatedBadge />}
            </div>
            <h1 className="font-headline text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
              {problem.title}
            </h1>
            <ProblemMeta problem={problem} />
            <TagList tags={problem.tags} />
          </header>

          {/* Description Slab */}
          <div className="editorial-card rounded-lg p-5 sm:p-6">
            <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-ink">{problem.description}</p>
          </div>

          {/* Structured Inquiry Quadrants */}
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="editorial-card rounded-lg p-4">
              <dt className="mb-2 border-b border-hairline-subtle pb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                01 // Affected Cohort
              </dt>
              <dd className="text-xs font-semibold text-ink-muted">Who experiences it</dd>
              <dd className="mt-1 break-words text-sm leading-relaxed text-ink">{problem.whoExperiences}</dd>
            </div>

            <div className="editorial-card rounded-lg p-4">
              <dt className="mb-2 border-b border-hairline-subtle pb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-signal">
                02 // Current Remediation
              </dt>
              <dd className="text-xs font-semibold text-ink-muted">What people do about it today</dd>
              <dd className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink">
                {problem.workaround ?? "Nothing yet."}
              </dd>
            </div>
          </dl>

          {/* Attachments */}
          {(attachments.length > 0 || isAuthor) && (
            <section aria-labelledby="attachments-heading" className="editorial-card space-y-3 rounded-lg p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline-subtle pb-2.5">
                <h2 id="attachments-heading" className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Attachments &amp; Evidence
                </h2>
                {isAuthor && (
                  <Link
                    href={`/problems/${problem.id}/edit#attachments`}
                    className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Add or remove attachments
                  </Link>
                )}
              </div>
              {attachments.length > 0 ? (
                <AttachmentList problemId={problem.id} attachments={attachments} />
              ) : (
                <p className="text-sm text-ink-subtle">No screenshots, documents or links yet.</p>
              )}
            </section>
          )}

          {/* Resonance & Contributions */}
          <section aria-labelledby="contributions-heading" className="editorial-card space-y-4 rounded-lg p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline-subtle pb-3">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                  <SensorsIcon className="h-3.5 w-3.5" />
                  Consensus Index
                </span>
                <h2 id="contributions-heading" className="mt-0.5 font-headline text-xl font-bold text-ink">
                  {/* Same author-excluding count that decides the Validated badge. */}
                  {facingText(problem.facingCount)}
                </h2>
              </div>
            </div>

            {!user ? (
              <Link
                href={signInUrl(here)}
                className="tactile-btn inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                Sign in to say you face this too
              </Link>
            ) : needsOnboarding ? (
              <FinishSetupLink here={here} />
            ) : isAuthor ? (
              <p className="rounded-md border border-hairline bg-surface-low px-3.5 py-2.5 text-xs text-ink-muted">
                You posted this problem, so others say whether they face it.
              </p>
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
              <ul aria-label="Written experiences" className="space-y-3 pt-1">
                {contributions.experiences.map((e) => (
                  <li key={e.id} className="rounded-md border border-hairline bg-surface-low p-4">
                    <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">{e.experience}</p>
                    <p className="mt-2 font-mono text-[11px] text-ink-subtle">
                      {e.author.name} · {formatDate(e.updatedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Comments Thread */}
          <section aria-labelledby="comments-heading" className="editorial-card space-y-4 rounded-lg p-5 sm:p-6">
            <h2 id="comments-heading" className="font-headline text-xl font-bold text-ink">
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
              <Link
                href={signInUrl(here)}
                className="inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Sign in to comment
              </Link>
            ) : needsOnboarding ? (
              <FinishSetupLink here={here} />
            ) : (
              <CommentForm problemId={problem.id} />
            )}
          </section>
        </div>

        {/* Sticky Diagnostic Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
          {/* Validation Matrix */}
          <div className="editorial-card space-y-4 rounded-lg p-5">
            <div className="flex items-center justify-between border-b border-hairline-subtle pb-2.5">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                <VerifiedIcon className="h-3.5 w-3.5" />
                Validation Matrix
              </span>
              {problem.validated && (
                <span className="rounded border border-emerald-border bg-emerald-soft px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-signal">
                  PEER VERIFIED
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-muted">Attestations</span>
                <span className="font-mono font-semibold tabular-nums text-ink">{problem.facingCount} / 10</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-high">
                <div
                  className="h-full rounded-full bg-emerald-signal transition-all duration-500"
                  style={{ width: `${peoplePct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-muted">Written accounts</span>
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {contributions.experiences.length} / 3
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-high">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${storiesPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Clans Working on This */}
          <section aria-labelledby="clans-heading" className="editorial-card space-y-3.5 rounded-lg p-5">
            <div className="flex items-center justify-between border-b border-hairline-subtle pb-2.5">
              <h2 id="clans-heading" className="flex items-center gap-1.5 font-headline text-base font-bold text-ink">
                <ClansIcon className="h-4 w-4 text-primary" />
                Clans working on this
              </h2>
              <span className="rounded border border-hairline bg-surface-low px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
                {working.length}
              </span>
            </div>

            {working.length === 0 ? (
              <p className="text-xs text-ink-subtle">No Clan has picked this up yet.</p>
            ) : (
              <ul aria-label="Clans working on this" className="space-y-2">
                {working.map((w) => (
                  <li key={w.id} className="rounded-md border border-hairline bg-surface-low p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <Link href={`/clans/${w.slug}`} className="text-sm font-semibold text-ink hover:text-primary">
                          {w.name}
                        </Link>
                        <span className="ml-1 text-xs text-ink-muted">is working on this</span>
                      </div>
                      {myClanIds.has(w.id) && (
                        <Link
                          href={`/clans/${w.slug}/rooms/${w.roomId}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-primary hover:underline"
                        >
                          <span>Open the Room</span>
                          <ExternalIcon className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {canOpenWith.length > 0 && (
              <div className="border-t border-hairline-subtle pt-3">
                <OpenRoomForm action={openRoomAction.bind(null, problem.id)} clans={canOpenWith} />
              </div>
            )}
          </section>
        </aside>
      </div>
    </article>
  );
}

function FinishSetupLink({ here }: { here: string }) {
  return (
    <Link href={welcomeUrl(here)} className="inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
      Finish setting up your profile to join in
    </Link>
  );
}

/** Title, description and share preview from the problem itself. */
export async function generateMetadata({ params }: PageProps<"/problems/[id]">): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const problem = await getProblem(await getDb(), id);
  if (!problem) return { title: "Problem not found" };
  const description =
    problem.description.length > 180 ? `${problem.description.slice(0, 177).trimEnd()}…` : problem.description;
  return {
    title: problem.title,
    description,
    alternates: { canonical: `/problems/${problem.id}` },
    openGraph: { type: "article", title: problem.title, description, authors: [problem.author.name], tags: problem.tags },
    twitter: { card: "summary_large_image", title: problem.title, description },
  };
}

export default function ProblemPage({ params }: PageProps<"/problems/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-hidden="true">
          <div className="shimmer-skeleton h-8 w-2/3 rounded" />
          <div className="shimmer-skeleton h-40 w-full rounded-lg" />
        </div>
      }
    >
      <ProblemDetail params={params} />
    </Suspense>
  );
}
