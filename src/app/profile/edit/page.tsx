import { Suspense } from "react";
import { getProfilePicks, listPickOptions } from "@/core/profiles";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { savePicksAction } from "../../welcome/actions";
import { PicksForm } from "../../welcome/picks-form";

async function EditPicks() {
  const user = await requireUser("/profile/edit");
  const db = await getDb();
  const [options, picks] = await Promise.all([listPickOptions(db), getProfilePicks(db, user.id)]);
  return (
    <PicksForm
      action={savePicksAction.bind(null, { returnTo: "/profile/edit", destination: "/profile" })}
      options={options}
      initial={{ skillIds: picks.skills.map((s) => s.id), interestIds: picks.interests.map((i) => i.id) }}
      submitLabel="Save changes"
    />
  );
}

export default function EditProfilePage() {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2 border-b border-hairline pb-4">
        <span className="inline-block rounded border border-hairline bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
          Profile Preferences
        </span>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">Your skills and interests</h1>
      </header>
      <Suspense fallback={<div className="shimmer-skeleton h-80 rounded-lg border border-hairline" />}>
        <EditPicks />
      </Suspense>
    </section>
  );
}
