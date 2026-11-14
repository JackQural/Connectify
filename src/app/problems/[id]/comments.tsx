"use client";

import { useActionState, useState } from "react";
import type { CommentView } from "@/core/comments";
import { COMMENT_LIMITS } from "@/core/problem-rules";
import { primaryButton, secondaryButton } from "@/app/clans/button-styles";
import { addCommentAction, deleteCommentAction, editCommentAction, type CommentFormState } from "../comments-actions";
import { formatDate } from "../labels";

const textarea =
  "w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20 aria-[invalid=true]:border-red-500";
const EMPTY: CommentFormState = { error: null, draft: "", attempt: 0 };

export function CommentForm({ problemId }: { problemId: string }) {
  const [state, run, pending] = useActionState(addCommentAction.bind(null, problemId), EMPTY);
  return (
    // A new key per attempt re-creates the form: cleared after posting, keeping the draft after a refusal.
    <form key={state.attempt} action={run} className="space-y-2" noValidate>
      <label htmlFor="comment-body" className="block text-sm font-medium">
        Add a comment
      </label>
      <textarea
        id="comment-body"
        name="body"
        rows={3}
        defaultValue={state.draft}
        maxLength={COMMENT_LIMITS.body.max}
        placeholder="Ask a question or add context."
        aria-invalid={Boolean(state.error)}
        aria-describedby={state.error ? "comment-error" : undefined}
        className={textarea}
      />
      {state.error && (
        <p id="comment-error" role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={primaryButton}>
        Post comment
      </button>
    </form>
  );
}

/** One comment; the commenter gets Edit and Delete. */
export function CommentItem({ comment, mine }: { comment: CommentView; mine: boolean }) {
  const [state, run, pending] = useActionState(editCommentAction.bind(null, comment.id, comment.problemId), EMPTY);
  // The page re-keys this item on a successful edit (editedAt changes), which closes the form.
  // `openedAt` remembers which attempt the form was opened at, so a refusal from an earlier
  // editing session is not shown again.
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const editing = openedAt !== null;
  const setEditing = (on: boolean) => setOpenedAt(on ? state.attempt : null);
  const refused = editing && state.attempt > openedAt && state.error !== null;
  const small = `${secondaryButton} px-2.5 py-1 text-xs`;

  if (editing) {
    return (
      <li className="rounded-xl border border-black/10 p-4 dark:border-white/15">
        <form key={state.attempt} action={run} className="space-y-2" noValidate>
          <label htmlFor={`edit-${comment.id}`} className="sr-only">
            Edit comment
          </label>
          <textarea
            id={`edit-${comment.id}`}
            name="body"
            rows={3}
            defaultValue={refused ? state.draft : comment.body}
            maxLength={COMMENT_LIMITS.body.max}
            aria-invalid={refused}
            aria-describedby={refused ? `edit-error-${comment.id}` : undefined}
            className={textarea}
          />
          {refused && (
            <p id={`edit-error-${comment.id}`} role="alert" className="text-sm text-red-600 dark:text-red-400">
              {state.error}
            </p>
          )}
          <div className="flex gap-2">
            <button disabled={pending} className={`${primaryButton} px-3 py-1 text-xs`}>
              Save
            </button>
            <button type="button" onClick={() => setEditing(false)} className={small}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="rounded-xl border border-black/10 p-4 dark:border-white/15">
      <p className="whitespace-pre-line">{comment.body}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm opacity-70">
        <span>
          {comment.author.name} · {formatDate(comment.createdAt)}
          {comment.editedAt && " · edited"}
        </span>
        {mine && (
          <>
            <button type="button" onClick={() => setEditing(true)} className={small} aria-label={`Edit comment: ${comment.body.slice(0, 30)}`}>
              Edit
            </button>
            <form
              action={deleteCommentAction.bind(null, comment.id, comment.problemId)}
              onSubmit={(e) => {
                if (!window.confirm("Delete this comment?")) e.preventDefault();
              }}
            >
              <button className={small} aria-label={`Delete comment: ${comment.body.slice(0, 30)}`}>
                Delete
              </button>
            </form>
          </>
        )}
      </div>
    </li>
  );
}
