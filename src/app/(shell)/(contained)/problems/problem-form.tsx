"use client";

import { useActionState } from "react";
import { FREQUENCIES, IMPACTS, LIMITS } from "@/core/problem-rules";
import { FREQUENCY_LABELS, IMPACT_LABELS } from "@/features/problems/labels";
import type { FormState } from "./actions";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial?: Record<string, string>;
  submitLabel: string;
};

export const input =
  "w-full rounded-md border border-hairline bg-surface-low px-3 py-2 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-primary focus:bg-surface focus:outline-none aria-[invalid=true]:border-danger-signal";

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wide text-ink">
        {label}
      </label>
      {hint && <p className="text-xs text-ink-subtle">{hint}</p>}
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-danger-signal">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProblemForm({ action, initial = {}, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { errors: {}, values: initial, attempt: 0 });
  const v = state.values;
  const e = state.errors;
  const errProps = (k: string) => ({ "aria-invalid": Boolean(e[k]), "aria-describedby": e[k] ? `${k}-error` : undefined });

  return (
    // React resets a form after its action runs; a new key per attempt re-creates it with what was typed and picked.
    <form key={state.attempt} action={formAction} className="editorial-card space-y-5 rounded-lg p-5 sm:p-6" noValidate>
      <Field id="title" label="Title" hint="One line that names the problem." error={e.title}>
        <input id="title" name="title" defaultValue={v.title} maxLength={LIMITS.title.max} className={input} {...errProps("title")} />
      </Field>

      <Field id="description" label="Description" hint="What happens, and why it's a problem." error={e.description}>
        <textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={v.description}
          maxLength={LIMITS.description.max}
          className={input}
          {...errProps("description")}
        />
      </Field>

      <Field id="whoExperiences" label="Who experiences it?" hint="For example: college students, small shop owners." error={e.whoExperiences}>
        <input id="whoExperiences" name="whoExperiences" defaultValue={v.whoExperiences} maxLength={LIMITS.whoExperiences.max} className={input} {...errProps("whoExperiences")} />
      </Field>

      <Field id="workaround" label="What do people do about it today? (optional)" error={e.workaround}>
        <textarea id="workaround" name="workaround" rows={2} defaultValue={v.workaround} maxLength={LIMITS.workaround.max} className={input} {...errProps("workaround")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="frequency" label="How often?" error={e.frequency}>
          <select id="frequency" name="frequency" defaultValue={v.frequency ?? ""} className={input} {...errProps("frequency")}>
            <option value="" disabled>
              Choose…
            </option>
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {FREQUENCY_LABELS[f]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="impact" label="How big is the impact?" error={e.impact}>
          <select id="impact" name="impact" defaultValue={v.impact ?? ""} className={input} {...errProps("impact")}>
            <option value="" disabled>
              Choose…
            </option>
            {IMPACTS.map((i) => (
              <option key={i} value={i}>
                {IMPACT_LABELS[i]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="tags" label="Tags" hint="1 to 5, separated by commas. For example: transport, students" error={e.tags}>
        <input id="tags" name="tags" defaultValue={v.tags} className={input} {...errProps("tags")} />
      </Field>

      <div className="border-t border-hairline-subtle pt-4">
        <button
          disabled={pending}
          className="tactile-btn inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
