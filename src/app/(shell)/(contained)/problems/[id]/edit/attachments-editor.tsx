"use client";

import { useActionState } from "react";
import type { AttachmentView } from "@/core/attachments";
import { ATTACHMENT_LIMITS } from "@/core/attachments";
import { ACCEPT_FILE_TYPES, FILE_LIMITS } from "@/core/file-rules";
import { LinkIcon, UploadIcon } from "@/components/icons";
import { primaryButton, secondaryButton } from "@/app/(shell)/(contained)/clans/button-styles";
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
    <section id="attachments" aria-labelledby="attachments-heading" className="editorial-card space-y-5 rounded-lg p-5 sm:p-6">
      <div className="border-b border-hairline-subtle pb-3">
        <h2 id="attachments-heading" className="font-headline text-xl font-bold text-ink">
          Attachments
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Screenshots, documents and links that show the problem. Up to {ATTACHMENT_LIMITS.perProblem}.
        </p>
      </div>

      {attachments.length > 0 && (
        <ul aria-label="Attachments" className="divide-y divide-hairline-subtle rounded-md border border-hairline bg-surface-low">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-muted">
                {a.kind}
              </span>
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">{a.name}</span>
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
        <p className="text-xs text-ink-muted">This Problem has the maximum number of attachments. Remove one to add another.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <form key={state.attempt} action={addLink} className="space-y-3 rounded-md border border-hairline bg-surface-low p-4" noValidate>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink">
              <LinkIcon className="h-3.5 w-3.5 text-primary" />
              <span>Add a link</span>
            </p>
            <div className="space-y-1">
              <label htmlFor="link-url" className="block text-xs font-medium text-ink-muted">
                Address (https://…)
              </label>
              <input id="link-url" name="url" type="url" defaultValue={state.url} className={input} aria-invalid={Boolean(state.error)} aria-describedby={state.error ? "link-error" : undefined} />
            </div>
            <div className="space-y-1">
              <label htmlFor="link-label" className="block text-xs font-medium text-ink-muted">
                Label (optional)
              </label>
              <input id="link-label" name="label" defaultValue={state.label} maxLength={ATTACHMENT_LIMITS.label.max} className={input} />
            </div>
            {state.error && (
              <p id="link-error" role="alert" className="text-xs font-medium text-danger-signal">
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
            className="space-y-3 rounded-md border border-dashed border-hairline-strong bg-surface-low p-4"
          >
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink">
              <UploadIcon className="h-3.5 w-3.5 text-primary" />
              <span>Upload a file</span>
            </p>
            <label htmlFor="attachment-file" className="block text-xs leading-relaxed text-ink-muted">
              Image, PDF, text, CSV or Office document, up to {FILE_LIMITS.maxBytes / 1024 / 1024} MB
            </label>
            <input
              id="attachment-file"
              name="file"
              type="file"
              required
              accept={ACCEPT_FILE_TYPES}
              className="block w-full text-xs text-ink-muted file:mr-3 file:rounded file:border file:border-hairline file:bg-surface file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-ink"
            />
            {uploadError && (
              <p role="alert" className="text-xs font-medium text-danger-signal">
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
