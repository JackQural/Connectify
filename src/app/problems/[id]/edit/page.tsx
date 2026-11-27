import { Suspense } from "react";
import { notFound } from "next/navigation";
import { listAttachments } from "@/core/attachments";
import { FILE_ERRORS } from "@/core/file-rules";
import { getProblem } from "@/core/problems";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { deleteProblemAction, updateProblemAction } from "../../actions";
import { ProblemForm } from "../../problem-form";
import { AttachmentsEditor } from "./attachments-editor";
import { DeleteButton } from "./delete-button";

/** Upload refusals arrive as a short code in the URL; only these fixed sentences are ever shown. */
const ATTACHMENT_ERRORS: Record<string, string> = {
  ...FILE_ERRORS,
  author: "Only the author can add attachments.",
  limit: "This Problem already has the maximum number of attachments.",
};

async function EditForm({ params, searchParams }: PageProps<"/problems/[id]/edit">) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/problems/${id}/edit`);
  const db = await getDb();
  const [problem, attachments] = await Promise.all([getProblem(db, id), listAttachments(db, id)]);
  if (!problem || problem.author.id !== user.id) notFound();
  const uploadError = typeof error === "string" && error in ATTACHMENT_ERRORS ? ATTACHMENT_ERRORS[error] : null;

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
      <AttachmentsEditor problemId={problem.id} attachments={attachments} uploadError={uploadError} />
      <form action={deleteProblemAction.bind(null, problem.id)} className="border-t pt-6">
        <DeleteButton />
      </form>
    </div>
  );
}

export default function EditProblemPage(props: PageProps<"/problems/[id]/edit">) {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Edit problem</h1>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <EditForm {...props} />
      </Suspense>
    </section>
  );
}
