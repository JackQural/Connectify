"use client";

import { useActionState } from "react";
import type { MembershipState } from "../actions";
import { secondaryButton } from "../button-styles";

type Action = () => Promise<MembershipState>;

/** One button that runs a membership action and shows its message, if it was refused. */
export function ActionButton({
  action,
  label,
  className = secondaryButton,
  confirm,
}: {
  action: Action;
  label: string;
  className?: string;
  confirm?: string;
}) {
  const [state, run, pending] = useActionState(action, { message: null });
  return (
    <form
      action={run}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline-flex flex-col gap-1"
    >
      <button disabled={pending} className={className}>
        {label}
      </button>
      {state.message && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}
    </form>
  );
}
