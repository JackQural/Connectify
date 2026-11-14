import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoom, listMessages } from "@/core/rooms";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { Chat } from "./chat";

async function Room({ params }: { params: PageProps<"/clans/[slug]/rooms/[roomId]">["params"] }) {
  const { slug, roomId } = await params;
  const here = `/clans/${slug}/rooms/${roomId}`;
  const user = await requireUser(here);
  const db = await getDb();
  // Non-members get the same answer as a Room that does not exist.
  const room = await getRoom(db, user.id, roomId);
  if (!room || room.clan.slug !== slug) notFound();
  const messages = (await listMessages(db, user.id, roomId)) ?? [];

  return (
    <section className="space-y-4">
      <nav aria-label="Breadcrumb" className="text-sm opacity-70">
        <Link href={`/clans/${room.clan.slug}`} className="underline-offset-4 hover:underline">
          {room.clan.name}
        </Link>{" "}
        / Rooms
      </nav>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold">{room.name}</h1>
        {room.kind === "problem" && room.problemId && (
          <Link href={`/problems/${room.problemId}`} className="text-sm underline underline-offset-4">
            Open the Problem
          </Link>
        )}
      </div>
      <Chat roomId={room.id} returnTo={here} initial={messages} meId={user.id} />
    </section>
  );
}

export default function RoomPage({ params }: PageProps<"/clans/[slug]/rooms/[roomId]">) {
  return (
    <Suspense fallback={<p className="opacity-60">Loading room…</p>}>
      <Room params={params} />
    </Suspense>
  );
}
