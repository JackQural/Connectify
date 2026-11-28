import { Suspense } from "react";
import { connection } from "next/server";
import { listClans } from "@/core/clans";
import { listLatestProblems } from "@/core/problems";
import { getDb } from "@/server/db";
import { Universe3DWorkspace } from "./universe-3d";

async function UniverseLoader() {
  await connection();
  const db = await getDb();
  const [feed, clans] = await Promise.all([listLatestProblems(db, { limit: 40 }), listClans(db)]);
  return <Universe3DWorkspace problems={feed.problems} clanCount={clans.length} />;
}

export default function UniversePage() {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-[#09090B]" />}>
      <UniverseLoader />
    </Suspense>
  );
}
