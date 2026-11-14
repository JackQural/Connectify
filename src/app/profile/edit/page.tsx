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
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Your skills and interests</h1>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <EditPicks />
      </Suspense>
    </section>
  );
}
