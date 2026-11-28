import { Suspense } from "react";
import { connection } from "next/server";
import { getSettings } from "@/core/settings";
import { getDb } from "@/server/db";
import { SettingsPanel } from "./settings-panel";

async function LiveThresholds() {
  await connection();
  const s = await getSettings(await getDb());

  return (
    <section className="editorial-card space-y-3 rounded-lg p-5 sm:p-6">
      <div className="border-b border-hairline-subtle pb-2.5">
        <h2 className="font-headline text-lg font-bold text-ink">Active Network Thresholds</h2>
      </div>
      <dl className="grid gap-3 font-mono text-xs sm:grid-cols-2">
        <div className="rounded-md border border-hairline bg-surface-low p-3">
          <dt className="text-[10px] uppercase text-ink-subtle">Validated People</dt>
          <dd className="mt-1 text-base font-bold text-ink">{s.validated_min_people}</dd>
        </div>
        <div className="rounded-md border border-hairline bg-surface-low p-3">
          <dt className="text-[10px] uppercase text-ink-subtle">Validated Stories</dt>
          <dd className="mt-1 text-base font-bold text-ink">{s.validated_min_written}</dd>
        </div>
        <div className="rounded-md border border-hairline bg-surface-low p-3">
          <dt className="text-[10px] uppercase text-ink-subtle">Contribution Weight</dt>
          <dd className="mt-1 text-base font-bold text-ink">{s.trending_weight_contribution}</dd>
        </div>
        <div className="rounded-md border border-hairline bg-surface-low p-3">
          <dt className="text-[10px] uppercase text-ink-subtle">Room Opened Weight</dt>
          <dd className="mt-1 text-base font-bold text-ink">{s.trending_weight_room_opened}</dd>
        </div>
      </dl>
    </section>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2 border-b border-hairline pb-5">
        <span className="inline-block rounded border border-hairline bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
          Node Configuration
        </span>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">Settings</h1>
        <p className="text-sm text-ink-muted">Customize your Signal Atelier workspace and inspect active thresholds.</p>
      </section>

      <SettingsPanel />

      <Suspense fallback={<div className="shimmer-skeleton h-40 rounded-lg border border-hairline" />}>
        <LiveThresholds />
      </Suspense>
    </div>
  );
}
