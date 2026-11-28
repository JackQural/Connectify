import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClan, type Person } from "@/core/clans";
import { listRooms } from "@/core/rooms";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { ArrowRightIcon, ChatIcon, KanbanIcon } from "@/components/icons";
import { people } from "@/features/problems/labels";
import {
  approveJoinAction,
  leaveClanAction,
  rejectJoinAction,
  removeMemberAction,
  requestToJoinAction,
} from "../actions";
import { Avatar } from "../avatar";
import { primaryButton as primary } from "../button-styles";
import { ActionButton } from "./membership";

function PersonRow({ person, children }: { person: Person; children?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-md border border-hairline bg-surface-low px-3.5 py-2.5">
      <Avatar name={person.name} url={person.avatarUrl} size="sm" />
      <span className="flex-1 truncate text-sm font-medium text-ink">{person.name}</span>
      {children}
    </li>
  );
}

async function ClanDetail({ params }: { params: PageProps<"/clans/[slug]">["params"] }) {
  const user = await getSignedInUser(); // also marks this as per-request
  const { slug } = await params;
  const db = await getDb();
  const clan = await getClan(db, slug, user?.id ?? null);
  if (!clan) notFound();
  const here = `/clans/${clan.slug}`;
  const inClan = clan.viewer === "owner" || clan.viewer === "member";
  const rooms = inClan && user ? (await listRooms(db, user.id, clan.id)) ?? [] : [];

  return (
    <article className="animate-atelier-in space-y-6">
      {/* Clan Architectural Header */}
      <header className="editorial-card editorial-grid-bg flex flex-col gap-5 rounded-lg p-6 sm:flex-row sm:items-start">
        <Avatar name={clan.name} url={clan.avatarUrl} size="lg" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
              Clan Circle
            </span>
            <span className="font-mono text-xs text-ink-muted">
              {people(clan.memberCount)} · Owner: {clan.owner.name}
            </span>
          </div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">{clan.name}</h1>
          {clan.description && <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink-muted">{clan.description}</p>}
        </div>
      </header>

      {/* Membership Banner */}
      <section aria-label="Your membership" className="editorial-card rounded-lg p-4">
        {!user ? (
          <Link href={signInUrl(here)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Sign in to request to join
          </Link>
        ) : clan.viewer === "owner" ? (
          <p className="font-mono text-xs font-medium text-emerald-signal">You own this Clan.</p>
        ) : clan.viewer === "member" ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs font-medium text-emerald-signal">{"You're a Member."}</p>
            <ActionButton
              action={leaveClanAction.bind(null, clan.id, clan.slug)}
              label="Leave Clan"
              confirm={`Leave ${clan.name}? You can ask to join again later.`}
            />
          </div>
        ) : clan.viewer === "pending" ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-amber-signal">Request sent. The Owner will decide.</p>
            <ActionButton action={leaveClanAction.bind(null, clan.id, clan.slug)} label="Withdraw request" />
          </div>
        ) : (
          <ActionButton action={requestToJoinAction.bind(null, clan.id, clan.slug)} label="Request to join" className={primary} />
        )}
      </section>

      {inClan && (
        <section aria-labelledby="rooms-heading" className="editorial-card space-y-4 rounded-lg p-5 sm:p-6">
          <div className="border-b border-hairline-subtle pb-3">
            <h2 id="rooms-heading" className="font-headline text-xl font-bold text-ink">
              Rooms
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Only members can see Rooms. The Owner opens a Room for a Problem from that Problem&apos;s page.
            </p>
          </div>
          <ul aria-label="Rooms" className="grid gap-3 sm:grid-cols-2">
            {rooms.map((r) => (
              <li key={r.id}>
                <Link
                  href={`${here}/rooms/${r.id}`}
                  className="tactile-btn group flex items-center justify-between gap-3 rounded-md border border-hairline bg-surface-low px-4 py-3.5 hover:border-primary"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {r.kind === "general" ? (
                        <ChatIcon className="h-4 w-4 shrink-0 text-primary" />
                      ) : (
                        <KanbanIcon className="h-4 w-4 shrink-0 text-emerald-signal" />
                      )}
                      <span className="truncate text-sm font-semibold text-ink group-hover:text-primary">{r.name}</span>
                    </div>
                    <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                      {r.kind === "general" ? "General chat" : "Problem Room"}
                    </span>
                  </div>
                  <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-ink-subtle group-hover:text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {clan.viewer === "owner" && clan.pending.length > 0 && (
        <section aria-labelledby="requests-heading" className="editorial-card space-y-3 rounded-lg border-amber-border p-5 sm:p-6">
          <h2 id="requests-heading" className="font-headline text-xl font-bold text-ink">
            Join requests ({clan.pending.length})
          </h2>
          <ul aria-label="Join requests" className="space-y-2">
            {clan.pending.map((p) => (
              <PersonRow key={p.id} person={p}>
                <ActionButton action={approveJoinAction.bind(null, clan.id, clan.slug, p.id)} label="Approve" className={primary} />
                <ActionButton action={rejectJoinAction.bind(null, clan.id, clan.slug, p.id)} label="Reject" />
              </PersonRow>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="members-heading" className="editorial-card space-y-3 rounded-lg p-5 sm:p-6">
        <h2 id="members-heading" className="font-headline text-xl font-bold text-ink">
          Members
        </h2>
        <ul aria-label="Members" className="space-y-2">
          <PersonRow person={clan.owner}>
            <span className="rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary">
              Owner
            </span>
          </PersonRow>
          {clan.members.map((m) => (
            <PersonRow key={m.id} person={m}>
              {clan.viewer === "owner" && (
                <ActionButton
                  action={removeMemberAction.bind(null, clan.id, clan.slug, m.id)}
                  label="Remove"
                  confirm={`Remove ${m.name} from ${clan.name}?`}
                />
              )}
            </PersonRow>
          ))}
        </ul>
        {clan.members.length === 0 && <p className="text-xs text-ink-subtle">No Members yet besides the Owner.</p>}
      </section>
    </article>
  );
}

export default function ClanPage({ params }: PageProps<"/clans/[slug]">) {
  return (
    <Suspense fallback={<div className="shimmer-skeleton h-64 rounded-lg border border-hairline" />}>
      <ClanDetail params={params} />
    </Suspense>
  );
}
