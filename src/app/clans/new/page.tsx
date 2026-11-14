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
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Create a Clan</h1>
      <p className="opacity-80">You become its Owner. People ask to join, and you decide who gets in.</p>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <SignedInForm />
      </Suspense>
    </section>
  );
}
