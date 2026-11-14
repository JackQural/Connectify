import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoom, type RoomPage } from "@/core/rooms";
import type { User } from "@/core/users";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import type { Db } from "@/core/db";

export type RoomTab = "chat" | "tasks" | "files";

/** Signs the visitor in if needed and loads the Room; non-members get the same 404 as a missing Room. */
export async function loadRoom(slug: string, roomId: string, tab: RoomTab): Promise<{ db: Db; user: User; room: RoomPage; base: string; here: string }> {
  const base = `/clans/${slug}/rooms/${roomId}`;
  const here = tab === "chat" ? base : `${base}/${tab}`;
  const user = await requireUser(here);
  const db = await getDb();
  const room = await getRoom(db, user.id, roomId);
  if (!room || room.clan.slug !== slug) notFound();
  return { db, user, room, base, here };
}

const TABS: { id: RoomTab; label: string; suffix: string }[] = [
  { id: "chat", label: "Chat", suffix: "" },
  { id: "tasks", label: "Tasks", suffix: "/tasks" },
  { id: "files", label: "Files", suffix: "/files" },
];

export function RoomHeader({ room, base, current }: { room: RoomPage; base: string; current: RoomTab }) {
  return (
    <header className="space-y-3">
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
      <nav aria-label="Room sections" className="flex gap-5 border-b border-black/10 dark:border-white/15">
        {TABS.map((t) =>
          t.id === current ? (
            <span key={t.id} aria-current="page" className="-mb-px border-b-2 border-foreground pb-2 font-medium">
              {t.label}
            </span>
          ) : (
            <Link key={t.id} href={`${base}${t.suffix}`} className="pb-2 opacity-70 hover:opacity-100">
              {t.label}
            </Link>
          ),
        )}
      </nav>
    </header>
  );
}
