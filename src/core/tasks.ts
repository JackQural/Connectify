import { and, asc, eq } from "drizzle-orm";
import { TASK_LIMITS } from "./clan-rules";
import type { Person } from "./clans";
import { schema, type Db } from "./db";
import { isUuid } from "./problems";
import { memberRoom } from "./rooms";

/**
 * A Room's task board. Same privacy rule as chat: every read or write joins the task → its Room →
 * the caller's active membership, so non-members get null / not_found.
 */

const { tasks, rooms, clanMembers, users } = schema;

export const TASK_STATUSES = ["todo", "doing", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TaskView = {
  id: string;
  roomId: string;
  title: string;
  status: TaskStatus;
  assignee: Person | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TaskInput = { title?: string; assigneeId?: string | null };
export type TaskResult = { ok: true; task: TaskView } | { ok: false; error: string };

const ASSIGNEE_ERROR = "The assignee must be a member of this Clan.";

const taskSelect = { task: tasks, assignee: users };
const toView = (r: { task: typeof tasks.$inferSelect; assignee: typeof users.$inferSelect | null }): TaskView => ({
  id: r.task.id,
  roomId: r.task.roomId,
  title: r.task.title,
  status: r.task.status,
  assignee: r.assignee ? { id: r.assignee.id, name: r.assignee.name, avatarUrl: r.assignee.avatarUrl } : null,
  createdAt: r.task.createdAt,
  updatedAt: r.task.updatedAt,
});

/** The board, oldest task first, or null for non-members. */
export async function listTasks(db: Db, userId: string, roomId: string): Promise<TaskView[] | null> {
  if (!(await memberRoom(db, userId, roomId))) return null;
  const rows = await db
    .select(taskSelect)
    .from(tasks)
    .leftJoin(users, eq(users.id, tasks.assigneeId))
    .where(eq(tasks.roomId, roomId))
    .orderBy(asc(tasks.createdAt), asc(tasks.id));
  return rows.map(toView);
}

function cleanTitle(raw: unknown): { ok: true; title: string } | { ok: false; error: string } {
  const title = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  if (!title) return { ok: false, error: "Give the task a title." };
  if (title.length > TASK_LIMITS.title.max) return { ok: false, error: `A title can be at most ${TASK_LIMITS.title.max} characters.` };
  return { ok: true, title };
}

/** An assignee must be an active member of the Room's Clan; returns their user row when they are. */
async function allowedAssignee(db: Db, clanId: string, assigneeId: string) {
  if (!isUuid(assigneeId)) return null;
  const [row] = await db
    .select({ user: users })
    .from(clanMembers)
    .innerJoin(users, eq(users.id, clanMembers.userId))
    .where(and(eq(clanMembers.clanId, clanId), eq(clanMembers.userId, assigneeId), eq(clanMembers.status, "active")));
  return row?.user ?? null;
}

export async function createTask(db: Db, userId: string, roomId: string, input: TaskInput): Promise<TaskResult> {
  const title = cleanTitle(input.title);
  if (!title.ok) return title;
  const room = await memberRoom(db, userId, roomId);
  if (!room) return { ok: false, error: "not_found" };
  const assigneeId = input.assigneeId || null;
  const assignee = assigneeId ? await allowedAssignee(db, room.clanId, assigneeId) : null;
  if (assigneeId && !assignee) return { ok: false, error: ASSIGNEE_ERROR };

  const [row] = await db.insert(tasks).values({ roomId, title: title.title, assigneeId, createdBy: userId }).returning();
  return { ok: true, task: toView({ task: row, assignee }) };
}

/** The task with its Room's Clan, only if the caller is an active member there. */
async function memberTask(db: Db, userId: string, taskId: string) {
  if (!isUuid(taskId)) return null;
  const [row] = await db
    .select({ task: tasks, clanId: rooms.clanId })
    .from(tasks)
    .innerJoin(rooms, eq(rooms.id, tasks.roomId))
    .innerJoin(clanMembers, and(eq(clanMembers.clanId, rooms.clanId), eq(clanMembers.userId, userId), eq(clanMembers.status, "active")))
    .where(eq(tasks.id, taskId));
  return row ?? null;
}

/** Re-reads a task after a change; it may have been deleted by another member in between. */
async function saved(db: Db, taskId: string): Promise<TaskResult> {
  const [row] = await db.select(taskSelect).from(tasks).leftJoin(users, eq(users.id, tasks.assigneeId)).where(eq(tasks.id, taskId));
  return row ? { ok: true, task: toView(row) } : { ok: false, error: "not_found" };
}

/** Edits the title and/or assignee. `assigneeId: null` clears the assignee; leaving it out keeps it. */
export async function updateTask(db: Db, userId: string, taskId: string, input: TaskInput): Promise<TaskResult> {
  const found = await memberTask(db, userId, taskId);
  if (!found) return { ok: false, error: "not_found" };
  const changes: Partial<typeof tasks.$inferInsert> = {};
  if (input.title !== undefined) {
    const title = cleanTitle(input.title);
    if (!title.ok) return title;
    changes.title = title.title;
  }
  if (input.assigneeId !== undefined) {
    const assigneeId = input.assigneeId || null;
    if (assigneeId && !(await allowedAssignee(db, found.clanId, assigneeId))) return { ok: false, error: ASSIGNEE_ERROR };
    changes.assigneeId = assigneeId;
  }
  if (Object.keys(changes).length) await db.update(tasks).set({ ...changes, updatedAt: new Date() }).where(eq(tasks.id, taskId));
  return saved(db, taskId);
}

/** Moves a task to any column; forward and back are both allowed. */
export async function moveTask(db: Db, userId: string, taskId: string, status: TaskStatus): Promise<TaskResult> {
  if (!TASK_STATUSES.includes(status)) return { ok: false, error: "not_found" };
  const found = await memberTask(db, userId, taskId);
  if (!found) return { ok: false, error: "not_found" };
  await db.update(tasks).set({ status, updatedAt: new Date() }).where(eq(tasks.id, taskId));
  return saved(db, taskId);
}

export async function deleteTask(db: Db, userId: string, taskId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const found = await memberTask(db, userId, taskId);
  if (!found) return { ok: false, error: "not_found" };
  await db.delete(tasks).where(eq(tasks.id, taskId));
  return { ok: true };
}
