import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeftIcon } from "lucide-react";
import { getUniverseGraph } from "@/core/universe";
import { UniverseGraphView } from "@/features/universe/universe-graph";
import { getDb } from "@/server/db";

export const metadata: Metadata = { title: "Problem Universe" };

async function Universe() {
  await connection();
  const graph = await getUniverseGraph(await getDb());
  return <UniverseGraphView graph={graph} className="h-dvh w-full" />;
}

export default function UniversePage() {
  return (
    <div className="relative h-dvh w-full bg-[#f7f9fc] dark:bg-[#02050a]">
      <Suspense fallback={<div className="grid h-dvh place-items-center text-sm text-muted-foreground">Mapping the universe…</div>}>
        <Universe />
      </Suspense>
      <Link
        href="/"
        className="absolute bottom-14 left-4 inline-flex h-8 items-center gap-1.5 rounded-md border border-border/70 bg-card/80 px-3 text-[13px] shadow-sm backdrop-blur-md hover:bg-muted dark:border-white/10 dark:bg-black/55 dark:hover:bg-white/10 sm:bottom-16 sm:left-5"
      >
        <ArrowLeftIcon className="size-3.5" /> Back to Connectify
      </Link>
    </div>
  );
}
