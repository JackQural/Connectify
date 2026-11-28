import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listAttachments } from "@/core/attachments";
import { FILE_ERRORS } from "@/core/file-rules";
import { getProblem } from "@/core/problems";
import { requireUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { ArrowLeftIcon } from "@/components/icons";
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
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Link
          href={`/problems/${problem.id}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-primary"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Back to dossier</span>
        </Link>
      </div>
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
      <form
        action={deleteProblemAction.bind(null, problem.id)}
        className="editorial-card flex flex-wrap items-center justify-between gap-4 rounded-lg border-danger-border p-5"
      >
        <div>
          <p className="text-sm font-semibold text-ink">Danger zone</p>
          <p className="text-xs text-ink-muted">Permanently remove this problem and its attachments.</p>
        </div>
        <DeleteButton />
      </form>
    </div>
  );
}

export default function EditProblemPage(props: PageProps<"/problems/[id]/edit">) {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2 border-b border-hairline pb-4">
        <span className="inline-block rounded border border-hairline bg-surface-low px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
          Dossier Revision
        </span>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-ink sm:text-3xl">Edit problem</h1>
      </header>
      <Suspense fallback={<div className="shimmer-skeleton h-96 rounded-lg border border-hairline" />}>
        <EditForm {...props} />
      </Suspense>
    </section>
  );
}
