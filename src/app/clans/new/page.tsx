import { Suspense } from "react";
import { requireUser } from "@/server/auth";
import { createClanAction } from "../actions";
import { ClanForm } from "../clan-form";

async function SignedInForm() {
  await requireUser("/clans/new");
  return <ClanForm action={createClanAction} />;
}

export default function NewClanPage() {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2 border-b border-hairline pb-4">
        <span className="inline-block rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary">
          New Circle
        </span>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">Create a Clan</h1>
        <p className="text-xs leading-relaxed text-ink-muted">
          You become its Owner. People ask to join, and you decide who gets in.
        </p>
      </header>
      <Suspense fallback={<div className="shimmer-skeleton h-72 rounded-lg border border-hairline" />}>
        <SignedInForm />
      </Suspense>
    </section>
  );
}
