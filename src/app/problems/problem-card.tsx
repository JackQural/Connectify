import Link from "next/link";
import type { ProblemView } from "@/core/problems";
import { FREQUENCY_LABELS, IMPACT_LABELS, formatDate } from "./labels";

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
    </article>
  );
}
