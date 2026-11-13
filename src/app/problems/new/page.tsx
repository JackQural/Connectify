import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { createProblemAction } from "../actions";
import { ProblemForm } from "../problem-form";

async function SignedInForm() {
  if (!(await getSignedInUser())) redirect(signInUrl("/problems/new"));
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
