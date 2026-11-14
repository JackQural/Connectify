import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { listClans } from "@/core/clans";
import { getDb } from "@/server/db";
import { people } from "../problems/labels";
import { Avatar } from "./avatar";

async function ClanList() {
  await connection();
  const clans = await listClans(await getDb());
  if (clans.length === 0) return <p className="py-8 text-center opacity-70">No Clans yet. Start the first one.</p>;
  return (
    <ul className="space-y-3">
      {clans.map((c) => (
        <li key={c.id} className="flex items-center gap-4 rounded-xl border border-black/10 p-4 dark:border-white/15">
          <Avatar name={c.name} url={c.avatarUrl} />
          <div className="min-w-0">
            <h2 className="font-semibold">
              <Link href={`/clans/${c.slug}`} className="hover:underline">
                {c.name}
              </Link>
            </h2>
            <p className="text-sm opacity-70">{people(c.memberCount)}</p>
            {c.description && <p className="line-clamp-2 text-sm opacity-90">{c.description}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ClansPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Clans</h1>
          <p className="opacity-80">Groups of people who solve Problems together.</p>
        </div>
        <Link href="/clans/new" className="rounded-full bg-foreground px-5 py-2.5 font-medium text-background">
          Create a Clan
        </Link>
      </section>
      <Suspense fallback={<p className="opacity-60">Loading Clans…</p>}>
        <ClanList />
      </Suspense>
    </div>
  );
}
