"use client";

import { useActionState } from "react";
import { LIMITS } from "@/core/problem-rules";
import { CheckIcon, WavesIcon } from "@/components/icons";
import type { ContributionFormState } from "../actions";

type Props = {
  contribute: (prev: ContributionFormState, formData: FormData) => Promise<ContributionFormState>;
  withdraw: () => Promise<void>;
  /** The viewer's own Contribution, or null if they haven't clicked yet. */
  mine: { experience: string | null } | null;
};

export function ContributionForm({ contribute, withdraw, mine }: Props) {
  const [state, formAction, pending] = useActionState(contribute, { error: null, experience: "", attempt: 0 });
  // After a failed save, show what they typed; otherwise show what is saved.
  const text = state.error ? state.experience : (mine?.experience ?? "");

  return (
    <div className="space-y-3 rounded-md border border-hairline bg-surface-low p-4">
      {mine && (
        <p className="inline-flex items-center gap-1.5 rounded border border-emerald-border bg-emerald-soft px-2.5 py-1 font-mono text-xs font-semibold text-emerald-signal">
          <CheckIcon className="h-3.5 w-3.5" />
          <span>You face this too.</span>
        </p>
      )}
      {/* React resets a form after its action runs; a new key re-creates it with the right text. */}
      <form key={`${state.attempt}:${mine?.experience ?? ""}`} action={formAction} className="space-y-3" noValidate>
        <label htmlFor="experience" className="block text-xs font-semibold text-ink">
          Your experience (optional)
        </label>
        <textarea
          id="experience"
          name="experience"
          rows={3}
          defaultValue={text}
          maxLength={LIMITS.experience.max}
          placeholder="What happened when you faced it?"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "experience-error" : undefined}
          className="w-full rounded-md border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-primary focus:outline-none aria-[invalid=true]:border-danger-signal"
        />
        {state.error && (
          <p id="experience-error" className="text-xs font-medium text-danger-signal">
            {state.error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            disabled={pending}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
          >
            <WavesIcon className="h-3.5 w-3.5" />
            <span>{mine ? "Save experience" : "I face this too"}</span>
          </button>
        </div>
      </form>
      {mine && (
        <form action={withdraw}>
          <button className="tactile-btn rounded-md border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-hairline-strong hover:text-ink">
            Undo “I face this too”
          </button>
        </form>
      )}
    </div>
  );
}
