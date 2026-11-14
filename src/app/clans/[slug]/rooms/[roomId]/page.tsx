import { Suspense } from "react";
import { listMessages } from "@/core/rooms";
import { Chat } from "./chat";
import { loadRoom, RoomHeader } from "./room-shell";

async function Room({ params }: { params: PageProps<"/clans/[slug]/rooms/[roomId]">["params"] }) {
  const { slug, roomId } = await params;
  const { db, user, room, base, here } = await loadRoom(slug, roomId, "chat");
  const messages = (await listMessages(db, user.id, roomId)) ?? [];

  return (
    <section className="space-y-4">
      <RoomHeader room={room} base={base} current="chat" />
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
