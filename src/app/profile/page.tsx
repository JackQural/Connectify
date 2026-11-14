import { Suspense } from "react";
import Link from "next/link";
import { clansOf } from "@/core/clans";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";

async function ProfileCard() {
  const user = await requireUser("/profile");
  const clans = await clansOf(await getDb(), user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- avatars come from many provider hosts
          <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div
            aria-hidden
            className="flex h-16 w-16 items-center justify-center rounded-full bg-black/10 text-2xl font-semibold dark:bg-white/15"
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          {user.email && <p className="opacity-70">{user.email}</p>}
        </div>
      </div>

      <section aria-labelledby="my-clans" className="space-y-2">
        <h2 id="my-clans" className="text-lg font-semibold">
          Your Clans
        </h2>
        {clans.length === 0 ? (
          <p className="text-sm opacity-70">
            {"You're not in a Clan yet. "}
            <Link href="/clans" className="underline underline-offset-4">
              Find one or start your own.
            </Link>
          </p>
        ) : (
          <ul className="space-y-1">
            {clans.map((c) => (
              <li key={c.id}>
                <Link href={`/clans/${c.slug}`} className="underline-offset-4 hover:underline">
                  {c.name}
                </Link>{" "}
                <span className="text-sm opacity-70">· {c.role === "owner" ? "Owner" : "Member"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form action="/auth/sign-out" method="post">
        <button className="rounded-full border border-black/15 px-5 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10">
          Sign out
        </button>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="opacity-60">Loading your profile…</p>}>
      <ProfileCard />
    </Suspense>
  );
}
