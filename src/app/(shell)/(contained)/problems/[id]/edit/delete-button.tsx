"use client";

/** Asks before deleting, so a mis-tap doesn't remove a Problem. */
export function DeleteButton() {
  return (
    <button
      className="tactile-btn rounded-md border border-danger-border bg-danger-soft px-4 py-2 text-xs font-semibold text-danger-signal hover:opacity-90"
      onClick={(e) => {
        if (!confirm("Delete this problem? This can't be undone.")) e.preventDefault();
      }}
    >
      Delete problem
    </button>
  );
}
