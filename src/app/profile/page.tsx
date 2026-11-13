import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSignedInUser } from "@/server/auth";

async function ProfileCard() {
  const user = await getSignedInUser();
  if (!user) redirect("/sign-in");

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
