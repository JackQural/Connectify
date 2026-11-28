import { Suspense } from "react";
import Link from "next/link";
import { clansOf } from "@/core/clans";
import { getProfilePicks } from "@/core/profiles";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { ArrowRightIcon, ClansIcon, EditIcon } from "@/components/icons";

async function ProfileCard() {
  const user = await requireUser("/profile");
  const db = await getDb();
  const [clans, picks] = await Promise.all([clansOf(db, user.id), getProfilePicks(db, user.id)]);

  return (
    <div className="animate-atelier-in space-y-6">
      {/* Identity Header */}
      <header className="editorial-card editorial-grid-bg flex flex-wrap items-center justify-between gap-4 rounded-lg p-6">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatars come from many provider hosts
            <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-full border border-hairline object-cover" />
          ) : (
            <div
              aria-hidden
              className="flex h-16 w-16 items-center justify-center rounded-full border border-primary-border bg-primary-soft font-mono text-2xl font-bold text-primary"
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <span className="inline-block rounded border border-emerald-border bg-emerald-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-signal">
              Active Member
            </span>
            <h1 className="mt-1 font-headline text-2xl font-bold tracking-tight text-ink">{user.name}</h1>
            {user.email && <p className="font-mono text-xs text-ink-subtle">{user.email}</p>}
          </div>
        </div>

        <form action="/auth/sign-out" method="post">
          <button className="tactile-btn rounded-md border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink-muted hover:border-hairline-strong hover:text-ink cursor-pointer">
            Sign out
          </button>
        </form>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Skills & Interests */}
        <section aria-labelledby="my-picks" className="editorial-card space-y-4 rounded-lg p-5">
          <div className="flex items-center justify-between gap-2 border-b border-hairline-subtle pb-3">
            <h2 id="my-picks" className="font-headline text-lg font-bold text-ink">
              Skills and interests
            </h2>
            <Link
              href="/profile/edit"
              className="tactile-btn inline-flex items-center gap-1 rounded-md border border-hairline bg-surface-low px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:text-primary"
            >
              <EditIcon className="h-3 w-3" />
              <span>Edit</span>
            </Link>
          </div>
          <PickList label="Skills" names={picks.skills.map((s) => s.name)} />
          <PickList label="Interests" names={picks.interests.map((i) => i.name)} />
        </section>

        {/* Clans */}
        <section aria-labelledby="my-clans" className="editorial-card space-y-4 rounded-lg p-5">
          <div className="flex items-center justify-between gap-2 border-b border-hairline-subtle pb-3">
            <h2 id="my-clans" className="flex items-center gap-1.5 font-headline text-lg font-bold text-ink">
              <ClansIcon className="h-4 w-4 text-primary" />
              Your Clans
            </h2>
            <span className="rounded border border-hairline bg-surface-low px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
              {clans.length}
            </span>
          </div>
          {clans.length === 0 ? (
            <p className="text-xs leading-relaxed text-ink-muted">
              {"You're not in a Clan yet. "}
              <Link href="/clans" className="font-semibold text-primary underline underline-offset-4">
                Find one or start your own.
              </Link>
            </p>
          ) : (
            <ul className="space-y-2">
              {clans.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/clans/${c.slug}`}
                    className="flex items-center justify-between rounded-md border border-hairline bg-surface-low px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
                  >
                    <span>{c.name}</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-normal text-ink-subtle">
                      <span>{c.role === "owner" ? "Owner" : "Member"}</span>
                      <ArrowRightIcon className="h-3 w-3" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function PickList({ label, names }: { label: string; names: string[] }) {
  return (
    <div className="space-y-1.5">
      <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">{label}:</span>
      {names.length === 0 ? (
        <span className="text-xs text-ink-subtle">none yet</span>
      ) : (
        <ul aria-label={label} className="flex flex-wrap gap-1.5">
          {names.map((n) => (
            <li
              key={n}
              className="rounded border border-hairline bg-surface-low px-2.5 py-0.5 text-xs font-medium text-ink"
            >
              {n}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="shimmer-skeleton h-64 rounded-lg border border-hairline" />}>
      <ProfileCard />
    </Suspense>
  );
}
