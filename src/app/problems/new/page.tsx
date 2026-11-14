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
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Post a problem</h1>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <SignedInForm />
      </Suspense>
    </section>
  );
}
