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
      className="flex flex-col gap-2.5"
    >
      <div className="space-y-1">
        <label htmlFor="clanId" className="block text-xs font-semibold text-ink">
          Work on this in your Clan
        </label>
        <select
          id="clanId"
          name="clanId"
          defaultValue={clans[0]?.id}
          className="w-full rounded-md border border-hairline bg-surface-low px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none"
        >
          {clans.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <button
        disabled={pending}
        className="tactile-btn w-full rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
      >
        Open a Room
      </button>
      {state.error && (
        <p role="alert" className="text-xs font-medium text-danger-signal">
          {state.error}
        </p>
      )}
    </form>
  );
}
