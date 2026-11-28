import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { listClans } from "@/core/clans";
import { getDb } from "@/server/db";
import { ArrowRightIcon, ClansIcon, PlusIcon } from "@/components/icons";
import { people } from "@/features/problems/labels";
import { Avatar } from "./avatar";

async function ClanList() {
  await connection();
  const clans = await listClans(await getDb());
  if (clans.length === 0) {
    return (
      <div className="editorial-card editorial-grid-bg rounded-lg px-6 py-12 text-center">
        <p className="font-headline text-base font-semibold text-ink">No Clans yet. Start the first one.</p>
        <p className="mt-1.5 text-xs text-ink-muted">
          Create a collaborative circle to open private Problem Rooms with live chat, tasks, and files.
        </p>
      </div>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {clans.map((c, idx) => (
        <li
          key={c.id}
          style={{ animationDelay: `${Math.min(idx, 6) * 25}ms` }}
          className="editorial-card animate-atelier-in flex flex-col justify-between gap-4 rounded-lg p-5"
        >
          <div className="flex items-start gap-3.5">
            <Avatar name={c.name} url={c.avatarUrl} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-lg font-bold tracking-tight text-ink">
                  <Link href={`/clans/${c.slug}`} className="transition-colors hover:text-primary">
                    {c.name}
                  </Link>
                </h2>
              </div>
              <p className="mt-0.5 font-mono text-[11px] font-medium text-ink-subtle">{people(c.memberCount)}</p>
              {c.description && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">{c.description}</p>}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-hairline-subtle pt-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-signal" />
              Active Circle
            </span>
            <Link
              href={`/clans/${c.slug}`}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ink-muted hover:text-primary"
            >
              <span>Enter</span>
              <ArrowRightIcon className="h-3 w-3" />
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ClansPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-1 rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-semibold text-primary">
              <ClansIcon className="h-3 w-3" />
              Collaborative Circles
            </span>
          </div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-4xl">Clans</h1>
          <p className="text-sm text-ink-muted">Groups of people who solve Problems together.</p>
        </div>
        <Link
          href="/clans/new"
          className="tactile-btn inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          <span>Create a Clan</span>
        </Link>
      </section>
      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
            <div className="shimmer-skeleton h-36 rounded-lg border border-hairline" />
            <div className="shimmer-skeleton h-36 rounded-lg border border-hairline" />
          </div>
        }
      >
        <ClanList />
      </Suspense>
    </div>
  );
}
