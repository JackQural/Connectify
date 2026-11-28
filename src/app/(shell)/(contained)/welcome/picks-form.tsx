"use client";

import { useActionState } from "react";
import type { PickOption, PickOptions } from "@/core/profiles";
import type { PicksFormState } from "./actions";

type Props = {
  action: (prev: PicksFormState, formData: FormData) => Promise<PicksFormState>;
  options: PickOptions;
  initial?: { skillIds: string[]; interestIds: string[] };
  submitLabel: string;
};

export function PicksForm({ action, options, initial, submitLabel }: Props) {
  const [state, run, pending] = useActionState(action, {
    errors: {},
    skillIds: initial?.skillIds ?? [],
    interestIds: initial?.interestIds ?? [],
    attempt: 0,
  });

  return (
    // A new key per attempt re-creates the form with what was ticked, since React resets forms after actions.
    <form key={state.attempt} action={run} className="editorial-card space-y-8 rounded-lg p-5 sm:p-6" noValidate>
      <PickGroup
        name="skillIds"
        legend="Your skills"
        hint="What can you bring to a solution? Pick 1 to 10."
        options={options.skills}
        checked={state.skillIds}
        error={state.errors.skills}
      />
      <PickGroup
        name="interestIds"
        legend="Your interests"
        hint="Which kinds of problems do you care about? Pick 1 to 10."
        options={options.interests}
        checked={state.interestIds}
        error={state.errors.interests}
      />
      <div className="border-t border-hairline-subtle pt-4">
        <button
          disabled={pending}
          className="tactile-btn inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function PickGroup({
  name,
  legend,
  hint,
  options,
  checked,
  error,
}: {
  name: string;
  legend: string;
  hint: string;
  options: PickOption[];
  checked: string[];
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset className="space-y-3" aria-describedby={error ? errorId : undefined} aria-invalid={Boolean(error)}>
      <legend className="font-headline text-lg font-bold text-ink">{legend}</legend>
      <p className="text-xs text-ink-muted">{hint}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.id}
            className="tactile-btn cursor-pointer select-none rounded-md border border-hairline bg-surface-low px-3 py-1.5 text-xs font-medium text-ink-muted transition-all hover:border-hairline-strong hover:text-ink has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:checked]:shadow-xs"
          >
            <input type="checkbox" name={name} value={o.id} defaultChecked={checked.includes(o.id)} className="sr-only" />
            {o.name}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger-signal">
          {error}
        </p>
      )}
    </fieldset>
  );
}
