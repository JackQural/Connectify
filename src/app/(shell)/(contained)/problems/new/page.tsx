import { Suspense } from "react";
import { requireUser } from "@/server/auth";
import { createProblemAction } from "../actions";
import { ProblemForm } from "../problem-form";

async function SignedInForm() {
  await requireUser("/problems/new");
  return <ProblemForm action={createProblemAction} submitLabel="Post problem" />;
}

export default function NewProblemPage() {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2 border-b border-hairline pb-4">
        <span className="inline-block rounded border border-primary-border bg-primary-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary">
          New Monograph
        </span>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">Post a problem</h1>
        <p className="text-xs leading-relaxed text-ink-muted">
          Describe who faces this, how often it happens, and what people do today so others can confirm and collaborate.
        </p>
      </header>
      <Suspense fallback={<div className="shimmer-skeleton h-96 rounded-lg border border-hairline" />}>
        <SignedInForm />
      </Suspense>
    </section>
  );
}
