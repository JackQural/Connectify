import Link from "next/link";
import type { ProblemStatus, ProblemView } from "@/core/problems";
import { ArrowRightIcon, ClockIcon, WavesIcon } from "@/components/icons";
import { FREQUENCY_LABELS, IMPACT_LABELS, STATUS_LABELS, facingText, formatDate } from "./labels";

export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Problem tags">
      {tags.map((t) => (
        <li
          key={t}
          className="rounded border border-hairline bg-surface-low px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted"
        >
          #{t}
        </li>
      ))}
    </ul>
  );
}

export function ProblemMeta({ problem }: { problem: ProblemView }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
      <span className="inline-flex items-center gap-1.5 font-medium text-ink">
        <span
          aria-hidden="true"
          className="inline-flex h-5 w-5 items-center justify-center rounded border border-hairline bg-surface-low font-mono text-[10px] font-bold text-ink"
        >
          {problem.author.name.charAt(0).toUpperCase()}
        </span>
        {problem.author.name}
      </span>
      <span className="text-ink-subtle">·</span>
      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-subtle">
        <ClockIcon className="h-3 w-3" />
        {formatDate(problem.createdAt)}
      </span>
      <span className="text-ink-subtle">·</span>
      <span className="font-mono text-[11px] text-ink-subtle">{FREQUENCY_LABELS[problem.frequency]}</span>
      <span className="text-ink-subtle">·</span>
      <span
        className={`font-mono text-[11px] font-medium ${
          problem.impact === "critical"
            ? "text-danger-signal"
            : problem.impact === "high"
              ? "text-amber-signal"
              : "text-ink-subtle"
        }`}
      >
        {IMPACT_LABELS[problem.impact]} impact
      </span>
    </p>
  );
}

export function ValidatedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-emerald-border bg-emerald-soft px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-emerald-signal">
      ✓ Validated
    </span>
  );
}

export function StatusBadge({ status }: { status: ProblemStatus }) {
  if (status === "open") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded border border-hairline bg-surface-low px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-subtle" />
        {STATUS_LABELS.open}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-sky-border bg-sky-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-signal">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-signal" />
      {STATUS_LABELS[status]}
    </span>
  );
}

/** "12 face this" plus the Validated and status badges when earned. */
export function FacingLine({ problem }: { problem: ProblemView }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline-subtle pt-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface-low px-2.5 py-1 font-mono text-xs font-medium text-ink">
          <WavesIcon className="h-3.5 w-3.5 text-primary" />
          <span className="tabular-nums">{facingText(problem.facingCount)}</span>
        </span>
        {problem.validated && <ValidatedBadge />}
        {problem.status !== "open" && <StatusBadge status={problem.status} />}
      </div>
      <Link
        href={`/problems/${problem.id}`}
        className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ink-subtle transition-colors hover:text-primary"
      >
        <span>Inspect</span>
        <ArrowRightIcon className="h-3 w-3" />
      </Link>
    </div>
  );
}

export function ProblemCard({ problem, index = 0 }: { problem: ProblemView; index?: number }) {
  return (
    <article
      style={{ animationDelay: `${Math.min(index, 6) * 25}ms` }}
      className="editorial-card animate-atelier-in space-y-3.5 rounded-lg p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ProblemMeta problem={problem} />
      </div>

      <h2 className="font-headline text-xl font-bold leading-snug tracking-tight text-ink">
        <Link href={`/problems/${problem.id}`} className="transition-colors hover:text-primary">
          {problem.title}
        </Link>
      </h2>

      <p className="line-clamp-3 break-words text-sm leading-relaxed text-ink-muted">{problem.description}</p>

      <TagList tags={problem.tags} />

      <FacingLine problem={problem} />
    </article>
  );
}
