import Link from "next/link";
import type { ProblemStatus, ProblemView } from "@/core/problems";
import { FREQUENCY_LABELS, IMPACT_LABELS, STATUS_LABELS, facingText, formatDate } from "./labels";

export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Problem tags">
      {tags.map((t) => (
        <li key={t} className="rounded-full bg-black/5 px-3 py-0.5 text-sm dark:bg-white/10">
          #{t}
        </li>
      ))}
    </ul>
  );
}

export function ProblemMeta({ problem }: { problem: ProblemView }) {
  return (
    <p className="text-sm opacity-70">
      {problem.author.name} · {formatDate(problem.createdAt)} · {FREQUENCY_LABELS[problem.frequency]} ·{" "}
      {IMPACT_LABELS[problem.impact]} impact
    </p>
  );
}

export function ValidatedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-sm font-medium text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
      <span aria-hidden="true">✓</span> Validated
    </span>
  );
}

/** "Being solved" once a Clan has a Room for it; "Open" is the default and not shown on cards. */
export function StatusBadge({ status }: { status: ProblemStatus }) {
  if (status === "open") {
    return <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-sm font-medium dark:bg-white/10">{STATUS_LABELS.open}</span>;
  }
  return (
    <span className="rounded-full bg-sky-600/10 px-2.5 py-0.5 text-sm font-medium text-sky-800 dark:bg-sky-400/15 dark:text-sky-300">
      {STATUS_LABELS[status]}
    </span>
  );
}

/** "12 face this" plus the Validated and status badges when earned. */
export function FacingLine({ problem }: { problem: ProblemView }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className="opacity-80">{facingText(problem.facingCount)}</span>
      {problem.validated && <ValidatedBadge />}
      {problem.status !== "open" && <StatusBadge status={problem.status} />}
    </p>
  );
}

export function ProblemCard({ problem }: { problem: ProblemView }) {
  return (
    <article className="space-y-2 rounded-xl border border-black/10 p-4 dark:border-white/15">
      <h2 className="text-lg font-semibold">
        <Link href={`/problems/${problem.id}`} className="hover:underline">
          {problem.title}
        </Link>
      </h2>
      <ProblemMeta problem={problem} />
      <p className="line-clamp-3 opacity-90">{problem.description}</p>
      <TagList tags={problem.tags} />
      <FacingLine problem={problem} />
    </article>
  );
}
