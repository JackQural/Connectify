"use client";

import { useActionState } from "react";
import { CLAN_LIMITS } from "@/core/clan-rules";
import type { FormState } from "../problems/actions";
import { Field, input } from "../problems/problem-form";

export function ClanForm({ action }: { action: (prev: FormState, formData: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, { errors: {}, values: {}, attempt: 0 });
  const v = state.values;
  const e = state.errors;
  const errProps = (k: string) => ({ "aria-invalid": Boolean(e[k]), "aria-describedby": e[k] ? `${k}-error` : undefined });

  return (
    // React resets a form after its action runs; a new key per attempt re-creates it with what was typed.
    <form key={state.attempt} action={formAction} className="editorial-card space-y-5 rounded-lg p-5 sm:p-6" noValidate>
      <Field id="name" label="Clan name" hint="Short and memorable. For example: Bus Fixers" error={e.name}>
        <input id="name" name="name" defaultValue={v.name} maxLength={CLAN_LIMITS.name.max} className={input} {...errProps("name")} />
      </Field>

      <Field id="description" label="What is the Clan about? (optional)" error={e.description}>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={v.description}
          maxLength={CLAN_LIMITS.description.max}
          className={input}
          {...errProps("description")}
        />
      </Field>

      <Field id="avatarUrl" label="Avatar image link (optional)" hint="An https link to an image. Uploads are coming later." error={e.avatarUrl}>
        <input id="avatarUrl" name="avatarUrl" type="url" defaultValue={v.avatarUrl} className={input} {...errProps("avatarUrl")} />
      </Field>

      <div className="border-t border-hairline-subtle pt-4">
        <button
          disabled={pending}
          className="tactile-btn inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? "Creating…" : "Create Clan"}
        </button>
      </div>
    </form>
  );
}
