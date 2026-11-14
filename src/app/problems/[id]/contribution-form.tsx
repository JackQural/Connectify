"use client";

import { useActionState } from "react";
import { LIMITS } from "@/core/problem-rules";
import type { ContributionFormState } from "../actions";

type Props = {
  contribute: (prev: ContributionFormState, formData: FormData) => Promise<ContributionFormState>;
  withdraw: () => Promise<void>;
  /** The viewer's own Contribution, or null if they haven't clicked yet. */
  mine: { experience: string | null } | null;
};

const button = "rounded-full px-5 py-2 font-medium disabled:opacity-60";

export function ContributionForm({ contribute, withdraw, mine }: Props) {
  const [state, formAction, pending] = useActionState(contribute, { error: null, experience: "", attempt: 0 });
  // After a failed save, show what they typed; otherwise show what is saved.
  const text = state.error ? state.experience : (mine?.experience ?? "");

  return (
    <div className="space-y-3 rounded-xl border border-black/10 p-4 dark:border-white/15">
      {mine && <p className="font-medium">You face this too.</p>}
      {/* React resets a form after its action runs; a new key re-creates it with the right text. */}
      <form key={`${state.attempt}:${mine?.experience ?? ""}`} action={formAction} className="space-y-3" noValidate>
        <label htmlFor="experience" className="block text-sm font-medium">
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
          className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20 aria-[invalid=true]:border-red-500"
        />
        {state.error && (
          <p id="experience-error" className="text-sm text-red-600 dark:text-red-400">
            {state.error}
          </p>
        )}
        <button disabled={pending} className={`${button} bg-foreground text-background`}>
          {mine ? "Save experience" : "I face this too"}
        </button>
      </form>
      {mine && (
        <form action={withdraw}>
          <button className={`${button} border border-black/15 dark:border-white/20`}>Undo “I face this too”</button>
        </form>
      )}
    </div>
  );
}
