import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getSettings } from "@/core/settings";
import { TRENDING_WINDOW_DAYS } from "@/core/trending";
import { getDb } from "@/server/db";
import { ArrowRightIcon, ClansIcon, FlameIcon, SensorsIcon, VerifiedIcon } from "@/components/icons";

async function MethodologyContent() {
  await connection();
  const s = await getSettings(await getDb());

  const cards = [
    {
      num: "01",
      title: "Structured Problem Dossiers",
      tag: "INGESTION",
      icon: SensorsIcon,
      body: "Every problem captures who experiences it, recurrence frequency, severity impact, current workarounds, and supporting evidence—replacing vague social posts with reproducible telemetry.",
      metric: "Public by default · Tag indexed",
      href: "/problems/new",
      cta: "Submit a problem",
    },
    {
      num: "02",
      title: "Consensus & Validation Quorum",
      tag: "VERIFICATION",
      icon: VerifiedIcon,
      body: `A problem earns the Validated seal once at least ${s.validated_min_people} distinct members click "I face this too" (excluding the author) and at least ${s.validated_min_written} share written accounts.`,
      metric: `Quorum: ${s.validated_min_people} people · ${s.validated_min_written} stories`,
      href: "/validated",
      cta: "Browse Validated Registry",
    },
    {
      num: "03",
      title: "Velocity & Trending Resonance",
      tag: "RANKING",
      icon: FlameIcon,
      body: `Trending ranks problems by weighted community activity over the last ${TRENDING_WINDOW_DAYS} days with time decay so active, recent friction rises immediately.`,
      metric: `Weights: +${s.trending_weight_contribution} contribution · +${s.trending_weight_room_opened} room`,
      href: "/trending",
      cta: "View Trending feed",
    },
    {
      num: "04",
      title: "Clans, Private Rooms & Kanban",
      tag: "EXECUTION",
      icon: ClansIcon,
      body: "Solvers form Clans and open private Problem Rooms equipped with live chat, shared files, and a 3-column Kanban board—automatically marking the problem as Being solved.",
      metric: "1 Room per Problem per Clan",
      href: "/clans",
      cta: "Explore Clans",
    },
  ] as const;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <article key={c.num} className="editorial-card flex flex-col justify-between gap-4 rounded-lg p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-hairline-subtle pb-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-primary">
                  <Icon className="h-3.5 w-3.5" />
                  {`${c.num} // ${c.tag}`}
                </span>
                <span className="rounded border border-hairline bg-surface-low px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                  LIVE RULE
                </span>
              </div>
              <h2 className="font-headline text-xl font-bold text-ink">{c.title}</h2>
              <p className="text-sm leading-relaxed text-ink-muted">{c.body}</p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="rounded-md border border-hairline bg-surface-low px-3 py-2 font-mono text-[11px] font-medium text-ink">
                {c.metric}
              </div>
              <Link
                href={c.href}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary hover:underline"
              >
                <span>{c.cta}</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function MethodologyPage() {
  return (
    <div className="space-y-6">
      <section className="space-y-2 border-b border-hairline pb-6">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
          <span className="rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-semibold text-primary">
            Protocol Specification
          </span>
          <span className="text-ink-subtle">·</span>
          <span className="text-ink-muted">Alexandria Collective</span>
        </div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-4xl">Methodology</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          How Connectify turns individual friction reports into peer-validated problems and coordinated Clan solutions.
        </p>
      </section>

      <Suspense fallback={<div className="shimmer-skeleton h-80 rounded-lg border border-hairline" />}>
        <MethodologyContent />
      </Suspense>
    </div>
  );
}
