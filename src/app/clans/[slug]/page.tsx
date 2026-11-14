import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClan, type Person } from "@/core/clans";
import { listRooms } from "@/core/rooms";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { people } from "../../problems/labels";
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
    <li className="flex items-center gap-3">
      <Avatar name={person.name} url={person.avatarUrl} size="sm" />
      <span className="flex-1 truncate">{person.name}</span>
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
    <article className="space-y-8">
      <header className="flex items-start gap-4">
        <Avatar name={clan.name} url={clan.avatarUrl} size="lg" />
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-bold sm:text-3xl">{clan.name}</h1>
          <p className="text-sm opacity-70">
            {people(clan.memberCount)} · Owner: {clan.owner.name}
          </p>
          {clan.description && <p className="whitespace-pre-line opacity-90">{clan.description}</p>}
        </div>
      </header>

      {inClan && (
        <section aria-labelledby="rooms-heading" className="space-y-3">
          <h2 id="rooms-heading" className="text-xl font-bold">
            Rooms
          </h2>
          <p className="text-sm opacity-70">Only members can see Rooms. The Owner opens a Room for a Problem from that Problem&apos;s page.</p>
          <ul aria-label="Rooms" className="grid gap-2 sm:grid-cols-2">
            {rooms.map((r) => (
              <li key={r.id}>
                <Link
                  href={`${here}/rooms/${r.id}`}
                  className="block rounded-xl border border-black/10 px-4 py-3 hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]"
                >
                  <span className="font-medium">{r.name}</span>
                  <span className="block text-xs opacity-60">{r.kind === "general" ? "General chat" : "Problem Room"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Your membership" className="rounded-xl border border-black/10 p-4 dark:border-white/15">
        {!user ? (
          <Link href={signInUrl(here)} className="font-medium underline underline-offset-4">
            Sign in to request to join
          </Link>
        ) : clan.viewer === "owner" ? (
          <p className="text-sm opacity-80">You own this Clan.</p>
        ) : clan.viewer === "member" ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm">{"You're a Member."}</p>
            <ActionButton
              action={leaveClanAction.bind(null, clan.id, clan.slug)}
              label="Leave Clan"
              confirm={`Leave ${clan.name}? You can ask to join again later.`}
            />
          </div>
        ) : clan.viewer === "pending" ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm">Request sent. The Owner will decide.</p>
            <ActionButton action={leaveClanAction.bind(null, clan.id, clan.slug)} label="Withdraw request" />
          </div>
        ) : (
          <ActionButton action={requestToJoinAction.bind(null, clan.id, clan.slug)} label="Request to join" className={primary} />
        )}
      </section>

      {clan.viewer === "owner" && clan.pending.length > 0 && (
        <section aria-labelledby="requests-heading" className="space-y-3">
          <h2 id="requests-heading" className="text-xl font-bold">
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

      <section aria-labelledby="members-heading" className="space-y-3">
        <h2 id="members-heading" className="text-xl font-bold">
          Members
        </h2>
        <ul aria-label="Members" className="space-y-2">
          <PersonRow person={clan.owner}>
            <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-xs font-medium dark:bg-white/10">Owner</span>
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
        {clan.members.length === 0 && <p className="text-sm opacity-70">No Members yet besides the Owner.</p>}
      </section>
    </article>
  );
}

export default function ClanPage({ params }: PageProps<"/clans/[slug]">) {
  return (
    <Suspense fallback={<p className="opacity-60">Loading Clan…</p>}>
      <ClanDetail params={params} />
    </Suspense>
  );
}
