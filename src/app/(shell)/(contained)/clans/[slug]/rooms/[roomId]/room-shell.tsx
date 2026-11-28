import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoom, type RoomPage } from "@/core/rooms";
import type { User } from "@/core/users";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import type { Db } from "@/core/db";
import { ChatIcon, ChevronRightIcon, ExternalIcon, FolderIcon, KanbanIcon } from "@/components/icons";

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

const TABS: { id: RoomTab; label: string; suffix: string; icon: typeof ChatIcon }[] = [
  { id: "chat", label: "Chat", suffix: "", icon: ChatIcon },
  { id: "tasks", label: "Tasks", suffix: "/tasks", icon: KanbanIcon },
  { id: "files", label: "Files", suffix: "/files", icon: FolderIcon },
];

export function RoomHeader({ room, base, current }: { room: RoomPage; base: string; current: RoomTab }) {
  return (
    <header className="editorial-card space-y-4 rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-[11px] text-ink-subtle">
          <Link href={`/clans/${room.clan.slug}`} className="font-semibold text-ink transition-colors hover:text-primary">
            {room.clan.name}
          </Link>
          <ChevronRightIcon className="h-3 w-3" />
          <span>Rooms</span>
        </nav>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-border bg-emerald-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-signal">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-signal" />
          Workspace Live
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink">{room.name}</h1>
        {room.kind === "problem" && room.problemId && (
          <Link
            href={`/problems/${room.problemId}`}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface-low px-3 py-1.5 font-mono text-[11px] font-semibold text-primary hover:border-primary"
          >
            <span>Open the Problem</span>
            <ExternalIcon className="h-3 w-3" />
          </Link>
        )}
      </div>

      <nav aria-label="Room sections" className="flex flex-wrap gap-1 border-t border-hairline-subtle pt-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          return t.id === current ? (
            <span
              key={t.id}
              aria-current="page"
              className="inline-flex items-center gap-1.5 rounded-md border border-primary-border bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary"
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </span>
          ) : (
            <Link
              key={t.id}
              href={`${base}${t.suffix}`}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-low hover:text-ink"
            >
              <Icon className="h-3.5 w-3.5 text-ink-subtle" />
              {t.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
