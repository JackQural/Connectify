import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProfilePicks, listPickOptions } from "@/core/profiles";
import { requireUser } from "@/server/auth";
import { safeNextPath } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { savePicksAction } from "./actions";
import { PicksForm } from "./picks-form";

async function Welcome({ searchParams }: { searchParams: PageProps<"/welcome">["searchParams"] }) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(typeof rawNext === "string" ? rawNext : null);
  const here = `/welcome?next=${encodeURIComponent(next)}`;
  const user = await requireUser(here);
  if (user.onboardedAt) redirect(next); // nothing to do here any more; picks are edited from the profile
  const db = await getDb();
  const [options, picks] = await Promise.all([listPickOptions(db), getProfilePicks(db, user.id)]);

  return (
    <>
      <p className="text-sm leading-relaxed text-ink-muted">
        Welcome, <strong className="font-semibold text-ink">{user.name}</strong>. Tell us a little about yourself so
        your feed shows Problems that matter to you. You can change this any time from your profile.
      </p>
      <PicksForm
        action={savePicksAction.bind(null, { returnTo: here, destination: next })}
        options={options}
        initial={{ skillIds: picks.skills.map((s) => s.id), interestIds: picks.interests.map((i) => i.id) }}
        submitLabel="Continue"
      />
    </>
  );
}

export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2 border-b border-hairline pb-4">
        <span className="inline-block rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary">
          Node Onboarding
        </span>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">Welcome to Connectify</h1>
      </header>
      <Suspense fallback={<div className="shimmer-skeleton h-80 rounded-lg border border-hairline" />}>
        <Welcome searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
