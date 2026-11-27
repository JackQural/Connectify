"use client";

import { useActionState } from "react";
import type { AttachmentView } from "@/core/attachments";
import { ATTACHMENT_LIMITS } from "@/core/attachments";
import { ACCEPT_FILE_TYPES, FILE_LIMITS } from "@/core/file-rules";
import { primaryButton, secondaryButton } from "@/app/clans/button-styles";
import { addLinkAction, removeAttachmentAction } from "../../attachments-actions";
import { input } from "../../problem-form";

/** The author's attachment controls: current list with Remove, add a link, upload a file. */
export function AttachmentsEditor({
  problemId,
  attachments,
  uploadError,
}: {
  problemId: string;
  attachments: AttachmentView[];
  uploadError: string | null;
}) {
  const [state, addLink, pending] = useActionState(addLinkAction.bind(null, problemId), { error: null, url: "", label: "", attempt: 0 });
  const full = attachments.length >= ATTACHMENT_LIMITS.perProblem;

  return (
    <section id="attachments" aria-labelledby="attachments-heading" className="space-y-5 border-t pt-6">
      <div>
        <h2 id="attachments-heading" className="text-xl font-bold">
          Attachments
        </h2>
        <p className="text-sm opacity-70">
          Screenshots, documents and links that show the problem. Up to {ATTACHMENT_LIMITS.perProblem}.
        </p>
      </div>

      {attachments.length > 0 && (
        <ul aria-label="Attachments" className="divide-y divide-black/10 rounded-xl border border-black/10 dark:divide-white/15 dark:border-white/15">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs uppercase dark:bg-white/10">{a.kind}</span>
              <span className="min-w-0 flex-1 truncate">{a.name}</span>
              <form
                action={removeAttachmentAction.bind(null, a.id, problemId)}
                onSubmit={(e) => {
                  if (!window.confirm(`Remove "${a.name}"?`)) e.preventDefault();
                }}
              >
                <button className={`${secondaryButton} px-2.5 py-1 text-xs`} aria-label={`Remove "${a.name}"`}>
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {full ? (
        <p className="text-sm opacity-70">This Problem has the maximum number of attachments. Remove one to add another.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <form key={state.attempt} action={addLink} className="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/15" noValidate>
            <p className="font-medium">Add a link</p>
            <label htmlFor="link-url" className="block text-sm">
              Address (https://…)
            </label>
            <input id="link-url" name="url" type="url" defaultValue={state.url} className={input} aria-invalid={Boolean(state.error)} aria-describedby={state.error ? "link-error" : undefined} />
            <label htmlFor="link-label" className="block text-sm">
              Label (optional)
            </label>
            <input id="link-label" name="label" defaultValue={state.label} maxLength={ATTACHMENT_LIMITS.label.max} className={input} />
            {state.error && (
              <p id="link-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
                {state.error}
              </p>
            )}
            <button disabled={pending} className={primaryButton}>
              Add link
            </button>
          </form>

          <form
            action={`/problems/${problemId}/attachments/upload`}
            method="post"
            encType="multipart/form-data"
            className="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/15"
          >
            <p className="font-medium">Upload a file</p>
            <label htmlFor="attachment-file" className="block text-sm">
              Image, PDF, text, CSV or Office document, up to {FILE_LIMITS.maxBytes / 1024 / 1024} MB
            </label>
            <input id="attachment-file" name="file" type="file" required accept={ACCEPT_FILE_TYPES} className="block text-sm" />
            {uploadError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {uploadError}
              </p>
            )}
            <button className={primaryButton}>Upload</button>
          </form>
        </div>
      )}
    </section>
  );
}
