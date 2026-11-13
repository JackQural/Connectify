"use client";

/** Asks before deleting, so a mis-tap doesn't remove a Problem. */
export function DeleteButton() {
  return (
    <button
      className="rounded-full border border-red-500/50 px-5 py-2 text-sm font-medium text-red-600 dark:text-red-400"
      onClick={(e) => {
        if (!confirm("Delete this problem? This can't be undone.")) e.preventDefault();
      }}
    >
      Delete problem
    </button>
  );
}
