import Link from "next/link";
import { getSignedInUser } from "@/server/auth";
import { ChevronRightIcon } from "./icons";

export async function UserSidebarSlot() {
  const user = await getSignedInUser();

  if (!user) {
    return (
      <Link
        href="/sign-in"
        className="tactile-btn flex items-center justify-between rounded-md border border-hairline bg-surface px-3 py-2 text-xs font-medium text-ink hover:border-hairline-strong"
      >
        <span>Sign in to participate</span>
        <ChevronRightIcon className="h-3.5 w-3.5 text-ink-subtle" />
      </Link>
    );
  }

  return (
    <Link
      href="/profile"
      className="tactile-btn flex items-center justify-between gap-2 rounded-md border border-hairline bg-surface p-2 hover:border-hairline-strong"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="relative shrink-0">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatars come from many hosts
            <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full border border-hairline object-cover" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary-border bg-primary-soft font-mono text-xs font-bold text-primary">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-signal ring-2 ring-surface" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-ink">{user.name}</p>
          <p className="truncate font-mono text-[10px] text-ink-subtle">Active Member</p>
        </div>
      </div>
      <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
    </Link>
  );
}
