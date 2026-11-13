import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getProblem } from "@/core/problems";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { deleteProblemAction, updateProblemAction } from "../../actions";
import { ProblemForm } from "../../problem-form";
import { DeleteButton } from "./delete-button";

async function EditForm({ params }: { params: PageProps<"/problems/[id]/edit">["params"] }) {
  const { id } = await params;
  const user = await getSignedInUser();
  if (!user) redirect(signInUrl(`/problems/${id}/edit`));
  const problem = await getProblem(await getDb(), id);
  if (!problem || problem.author.id !== user.id) notFound();

  return (
    <div className="space-y-10">
      <ProblemForm
        action={updateProblemAction.bind(null, problem.id)}
        submitLabel="Save changes"
        initial={{
          title: problem.title,
          description: problem.description,
          whoExperiences: problem.whoExperiences,
          workaround: problem.workaround ?? "",
          frequency: problem.frequency,
          impact: problem.impact,
          tags: problem.tags.join(", "),
        }}
      />
      <form action={deleteProblemAction.bind(null, problem.id)} className="border-t pt-6">
        <DeleteButton />
      </form>
    </div>
  );
}

export default function EditProblemPage({ params }: PageProps<"/problems/[id]/edit">) {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Edit problem</h1>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </section>
  );
}
