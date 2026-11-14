"use client";

import { useActionState } from "react";
import type { OpenRoomState } from "../../clans/rooms-actions";

type ClanOption = { id: string; slug: string; name: string };

/** For Clan Owners: pick one of your Clans and open a Room for this Problem. */
export function OpenRoomForm({ action, clans }: { action: (prev: OpenRoomState, fd: FormData) => Promise<OpenRoomState>; clans: ClanOption[] }) {
  const [state, run, pending] = useActionState(action, { error: null });
  return (
    <form
      action={(fd) => {
        const chosen = clans.find((c) => c.id === fd.get("clanId"));
        fd.set("clanSlug", chosen?.slug ?? "");
        run(fd);
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <div className="space-y-1">
        <label htmlFor="clanId" className="block text-sm font-medium">
          Work on this in your Clan
        </label>
        <select id="clanId" name="clanId" defaultValue={clans[0]?.id} className="rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20">
          {clans.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <button disabled={pending} className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-60">
        Open a Room
      </button>
      {state.error && (
        <p role="alert" className="w-full text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}
