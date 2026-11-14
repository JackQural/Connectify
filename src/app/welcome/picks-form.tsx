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
    <form key={state.attempt} action={run} className="space-y-8" noValidate>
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
      <button disabled={pending} className="rounded-full bg-foreground px-6 py-3 font-medium text-background disabled:opacity-60">
        {pending ? "Saving…" : submitLabel}
      </button>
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
      <legend className="text-lg font-semibold">{legend}</legend>
      <p className="text-sm opacity-70">{hint}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.id}
            className="cursor-pointer rounded-full border border-black/15 px-3 py-1.5 text-sm has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background dark:border-white/20"
          >
            <input type="checkbox" name={name} value={o.id} defaultChecked={checked.includes(o.id)} className="sr-only" />
            {o.name}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </fieldset>
  );
}
