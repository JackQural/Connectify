import { Suspense } from "react";
import { getClan } from "@/core/clans";
import { listTasks } from "@/core/tasks";
import { loadRoom, RoomHeader } from "../room-shell";
import { TaskBoard } from "./task-board";

async function Board({ params }: { params: PageProps<"/clans/[slug]/rooms/[roomId]/tasks">["params"] }) {
  const { slug, roomId } = await params;
  const { db, user, room, base, here } = await loadRoom(slug, roomId, "tasks");
  const [tasks, clan] = await Promise.all([listTasks(db, user.id, roomId), getClan(db, slug, user.id)]);
  const members = clan ? [clan.owner, ...clan.members] : [];

  return (
    <section className="space-y-4">
      <RoomHeader room={room} base={base} current="tasks" />
      <TaskBoard roomId={room.id} returnTo={here} initial={tasks ?? []} members={members} />
    </section>
  );
}

export default function TasksPage({ params }: PageProps<"/clans/[slug]/rooms/[roomId]/tasks">) {
  return (
    <Suspense fallback={<p className="opacity-60">Loading board…</p>}>
      <Board params={params} />
    </Suspense>
  );
}
