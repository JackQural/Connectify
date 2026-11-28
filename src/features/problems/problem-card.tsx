import Link from "next/link";
import { ActivityIcon, RepeatIcon, UsersIcon, ZapIcon } from "lucide-react";
import type { Impact } from "@/core/problem-rules";
import type { ProblemStatus, ProblemView } from "@/core/problems";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { cn } from "@/ui/cn";
import { FREQUENCY_LABELS, IMPACT_LABELS, STATUS_LABELS, facingText, formatAgo, formatDate } from "./labels";

export function TagList({ tags, className }: { tags: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)} aria-label="Problem tags">
      {tags.map((t) => (
        <li key={t} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
          #{t}
        </li>
      ))}
    </ul>
  );
}

const IMPACT_TONE: Record<Impact, string> = {
  low: "text-muted-foreground",
  medium: "text-info",
  high: "text-warning",
  critical: "text-destructive",
};

/** Author, when it was posted, how often it happens and how badly. */
export function ProblemMeta({ problem, className }: { problem: ProblemView; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground", className)}>
      <span className="inline-flex items-center gap-2 font-medium text-foreground">
        <Avatar src={problem.author.avatarUrl} name={problem.author.name} size="xs" />
        {problem.author.name}
      </span>
      <time dateTime={problem.createdAt.toISOString()} title={formatDate(problem.createdAt)}>
        {formatAgo(problem.createdAt)}
      </time>
      <span className="inline-flex items-center gap-1">
        <RepeatIcon className="size-3.5" aria-hidden="true" />
        {FREQUENCY_LABELS[problem.frequency]}
      </span>
      <span className={cn("inline-flex items-center gap-1 font-medium", IMPACT_TONE[problem.impact])}>
        <ZapIcon className="size-3.5" aria-hidden="true" />
        {IMPACT_LABELS[problem.impact]} impact
      </span>
    </div>
  );
}

export function ValidatedBadge() {
  return (
    <Badge variant="success" className="gap-1">
      ✓ Validated
    </Badge>
  );
}

export function StatusBadge({ status }: { status: ProblemStatus }) {
  if (status === "open") return <Badge variant="outline">{STATUS_LABELS.open}</Badge>;
  return (
    <Badge variant="info">
      <ActivityIcon aria-hidden="true" />
      {STATUS_LABELS[status]}
    </Badge>
  );
}

/** How many people face it: the number that matters most, so it gets a pill of its own. */
export function FacingPill({ count, className }: { count: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs font-medium tabular-nums",
        count > 0 && "border-primary/25 bg-accent text-accent-foreground",
        className,
      )}
    >
      <UsersIcon className="size-3.5" aria-hidden="true" />
      {facingText(count)}
    </span>
  );
}

export function ProblemCard({ problem }: { problem: ProblemView }) {
  const href = `/problems/${problem.id}`;
  return (
    <article className="group relative rounded-xl border bg-card p-5 shadow-xs transition-all hover:-translate-y-px hover:border-primary/30 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <ProblemMeta problem={problem} />
        {problem.status !== "open" && <StatusBadge status={problem.status} />}
      </div>

      <h2 className="mt-3 text-lg leading-snug font-semibold tracking-tight text-balance">
        {/* The title link stretches over the whole card, so anywhere on it opens the problem. */}
        <Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
          <span className="transition-colors group-hover:text-primary">{problem.title}</span>
        </Link>
      </h2>

      <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed break-words text-muted-foreground">{problem.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <FacingPill count={problem.facingCount} />
        {problem.validated && <ValidatedBadge />}
        <TagList tags={problem.tags} className="ml-auto" />
      </div>
    </article>
  );
}

export function ProblemCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-6" aria-hidden="true">
      <div className="flex items-center gap-2">
        <div className="size-6 animate-skeleton rounded-full bg-muted" />
        <div className="h-3.5 w-40 animate-skeleton rounded bg-muted" />
      </div>
      <div className="mt-4 h-5 w-3/4 animate-skeleton rounded bg-muted" />
      <div className="mt-3 h-4 w-full animate-skeleton rounded bg-muted" />
      <div className="mt-2 h-4 w-2/3 animate-skeleton rounded bg-muted" />
      <div className="mt-5 flex gap-2">
        <div className="h-6 w-32 animate-skeleton rounded-full bg-muted" />
        <div className="ml-auto h-6 w-16 animate-skeleton rounded-md bg-muted" />
      </div>
    </div>
  );
}

