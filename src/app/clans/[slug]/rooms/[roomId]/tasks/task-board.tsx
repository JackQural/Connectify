"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { TASK_LIMITS } from "@/core/clan-rules";
import type { Person } from "@/core/clans";
import { TASK_STATUSES, type TaskStatus, type TaskView } from "@/core/tasks";
import { primaryButton, secondaryButton } from "@/app/clans/button-styles";
import { boardSnapshotAction, createTaskAction, deleteTaskAction, moveTaskAction, updateTaskAction } from "@/app/clans/tasks-actions";

/** How often the board asks for changes made by other members. */
export const BOARD_POLL_MS = 3000;

const COLUMN_LABELS: Record<TaskStatus, string> = { todo: "To Do", doing: "Doing", done: "Done" };
const input = "rounded-lg border border-black/15 bg-transparent px-3 py-1.5 text-sm dark:border-white/20";

type Props = { roomId: string; returnTo: string; initial: TaskView[]; members: Person[] };

export function TaskBoard({ roomId, returnTo, initial, members }: Props) {
  const [tasks, setTasks] = useState<TaskView[]>(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const addForm = useRef<HTMLFormElement>(null);

  // Poll for other members' changes; replace the board only when something differs.
  const snapshot = useRef(JSON.stringify(initial));
  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      try {
        const fresh = await boardSnapshotAction(roomId, returnTo);
        if (stopped || !fresh) return;
        const json = JSON.stringify(fresh);
        if (json !== snapshot.current) {
          snapshot.current = json;
          setTasks(fresh);
        }
      } catch {
        // Offline for a moment; the next tick tries again.
      }
    };
    const timer = setInterval(tick, BOARD_POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [roomId, returnTo]);

  // Functional updaters: a poll result that lands while an action is in flight is never overwritten.
  const apply = (change: (current: TaskView[]) => TaskView[]) =>
    setTasks((current) => {
      const next = change(current);
      snapshot.current = JSON.stringify(next);
      return next;
    });
  const upsert = (task: TaskView) =>
    apply((current) => (current.some((t) => t.id === task.id) ? current.map((t) => (t.id === task.id ? task : t)) : [...current, task]));

  const add = (form: HTMLFormElement) => {
    const fd = new FormData(form);
    start(async () => {
      const result = await createTaskAction(roomId, returnTo, {
        title: String(fd.get("title") ?? ""),
        assigneeId: String(fd.get("assigneeId") ?? "") || null,
      });
      if (!result.ok) return setError(result.error);
      setError(null);
      upsert(result.task);
      form.reset();
    });
  };

  const move = (task: TaskView, status: TaskStatus) =>
    start(async () => {
      const result = await moveTaskAction(task.id, returnTo, status);
      if (!result.ok) return setError(result.error === "not_found" ? "That task is gone." : result.error);
      upsert(result.task);
    });

  const remove = (task: TaskView) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    start(async () => {
      const result = await deleteTaskAction(task.id, returnTo);
      if (!result.ok) return setError("That task is gone.");
      apply((current) => current.filter((t) => t.id !== task.id));
    });
  };

  const save = (task: TaskView, form: HTMLFormElement, done: () => void) => {
    const fd = new FormData(form);
    start(async () => {
      const result = await updateTaskAction(task.id, returnTo, {
        title: String(fd.get("title") ?? ""),
        assigneeId: String(fd.get("assigneeId") ?? "") || null,
      });
      if (!result.ok) return setError(result.error);
      setError(null);
      upsert(result.task);
      done();
    });
  };

  return (
    <div className="space-y-4">
      <form
        ref={addForm}
        onSubmit={(e) => {
          e.preventDefault();
          add(e.currentTarget);
        }}
        className="flex flex-wrap items-end gap-2 rounded-xl border border-black/10 p-3 dark:border-white/15"
        noValidate
      >
        <div className="min-w-48 flex-1 space-y-1">
          <label htmlFor="new-title" className="block text-sm font-medium">
            New task
          </label>
          <input id="new-title" name="title" maxLength={TASK_LIMITS.title.max} placeholder="What needs doing?" className={`${input} w-full`} />
        </div>
        <div className="space-y-1">
          <label htmlFor="new-assignee" className="block text-sm font-medium">
            Assign to
          </label>
          <AssigneeSelect id="new-assignee" members={members} />
        </div>
        <button disabled={busy} className={primaryButton}>
          Add task
        </button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {TASK_STATUSES.map((status, i) => (
          <section key={status} aria-labelledby={`col-${status}`} className="space-y-2 rounded-xl bg-black/[.03] p-3 dark:bg-white/[.06]">
            <h2 id={`col-${status}`} className="font-semibold">
              {COLUMN_LABELS[status]} <span className="text-sm opacity-60">({tasks.filter((t) => t.status === status).length})</span>
            </h2>
            <ul aria-label={COLUMN_LABELS[status]} className="space-y-2">
              {tasks
                .filter((t) => t.status === status)
                .map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    members={members}
                    busy={busy}
                    onBack={i > 0 ? () => move(task, TASK_STATUSES[i - 1]) : undefined}
                    onForward={i < TASK_STATUSES.length - 1 ? () => move(task, TASK_STATUSES[i + 1]) : undefined}
                    onDelete={() => remove(task)}
                    onSave={(form, done) => save(task, form, done)}
                  />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function AssigneeSelect({ id, members, defaultValue = "" }: { id: string; members: Person[]; defaultValue?: string }) {
  return (
    <select id={id} name="assigneeId" defaultValue={defaultValue} className={input}>
      <option value="">Nobody yet</option>
      {members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  );
}

function TaskCard({
  task,
  members,
  busy,
  onBack,
  onForward,
  onDelete,
  onSave,
}: {
  task: TaskView;
  members: Person[];
  busy: boolean;
  onBack?: () => void;
  onForward?: () => void;
  onDelete: () => void;
  onSave: (form: HTMLFormElement, done: () => void) => void;
}) {
  const [editing, setEditing] = useState(false);
  const small = `${secondaryButton} px-2.5 py-1 text-xs`;

  if (editing) {
    return (
      <li className="rounded-lg border border-black/10 bg-background p-3 dark:border-white/15">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(e.currentTarget, () => setEditing(false));
          }}
          className="space-y-2"
          noValidate
        >
          <label htmlFor={`title-${task.id}`} className="sr-only">
            Title
          </label>
          <input id={`title-${task.id}`} name="title" defaultValue={task.title} maxLength={TASK_LIMITS.title.max} className={`${input} w-full`} />
          <label htmlFor={`assignee-${task.id}`} className="sr-only">
            Assign to
          </label>
          <AssigneeSelect id={`assignee-${task.id}`} members={members} defaultValue={task.assignee?.id ?? ""} />
          <div className="flex gap-2">
            <button disabled={busy} className={`${primaryButton} px-3 py-1 text-xs`}>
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
    <li className="space-y-2 rounded-lg border border-black/10 bg-background p-3 dark:border-white/15">
      <p className="font-medium">{task.title}</p>
      <p className="text-xs opacity-70">{task.assignee ? `Assigned to ${task.assignee.name}` : "Not assigned"}</p>
      <div className="flex flex-wrap gap-1.5">
        {onBack && (
          <button type="button" disabled={busy} onClick={onBack} className={small} aria-label={`Move "${task.title}" back`}>
            ←
          </button>
        )}
        {onForward && (
          <button type="button" disabled={busy} onClick={onForward} className={small} aria-label={`Move "${task.title}" forward`}>
            →
          </button>
        )}
        <button type="button" onClick={() => setEditing(true)} className={small} aria-label={`Edit "${task.title}"`}>
          Edit
        </button>
        <button type="button" disabled={busy} onClick={onDelete} className={small} aria-label={`Delete "${task.title}"`}>
          Delete
        </button>
      </div>
    </li>
  );
}
