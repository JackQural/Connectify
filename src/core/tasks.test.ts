import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, type User } from "./users";
import { approveJoin, createClan, requestToJoin } from "./clans";
import { listRooms } from "./rooms";
import { createTask, deleteTask, listTasks, moveTask, updateTask } from "./tasks";

let db: Db;
let close: () => Promise<void>;
let owner: User;
let member: User;
let outsider: User;
let roomId: string;
let otherRoomId: string;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  owner = await ensureUser(db, { authId: "test|priya", name: "Priya" });
  member = await ensureUser(db, { authId: "test|arun", name: "Arun" });
  outsider = await ensureUser(db, { authId: "test|meena", name: "Meena" });
  roomId = await generalRoomOf("Bus Fixers", owner, [member]);
  otherRoomId = await generalRoomOf("Water Watchers", outsider, []);
});
afterEach(async () => {
  await close();
});

async function generalRoomOf(name: string, by: User, members: User[]): Promise<string> {
  const created = await createClan(db, by.id, { name });
  if (!created.ok) throw new Error("setup failed");
  for (const m of members) {
    await requestToJoin(db, m.id, created.clan.id);
    await approveJoin(db, by.id, created.clan.id, m.id);
  }
  const rooms = await listRooms(db, by.id, created.clan.id);
  return rooms![0].id;
}

describe("the task board", () => {
  it("lets members add, edit, assign, move forward and back, and delete tasks", async () => {
    const created = await createTask(db, member.id, roomId, { title: "  Measure the pothole  " });
    if (!created.ok) throw new Error("expected success");
    expect(created.task).toMatchObject({ title: "Measure the pothole", status: "todo", assignee: null });

    expect(await updateTask(db, owner.id, created.task.id, { title: "Measure the pothole depth", assigneeId: member.id })).toMatchObject({
      ok: true,
      task: { title: "Measure the pothole depth", assignee: { id: member.id, name: "Arun" } },
    });

    expect(await moveTask(db, member.id, created.task.id, "doing")).toMatchObject({ ok: true, task: { status: "doing" } });
    expect(await moveTask(db, member.id, created.task.id, "done")).toMatchObject({ ok: true, task: { status: "done" } });
    expect(await moveTask(db, member.id, created.task.id, "doing")).toMatchObject({ ok: true, task: { status: "doing" } }); // back

    const board = await listTasks(db, owner.id, roomId);
    expect(board?.map((t) => [t.title, t.status, t.assignee?.name])).toEqual([["Measure the pothole depth", "doing", "Arun"]]);

    expect(await deleteTask(db, owner.id, created.task.id)).toEqual({ ok: true });
    expect(await listTasks(db, owner.id, roomId)).toEqual([]);
  });

  it("lists tasks oldest first and lets the assignee be cleared", async () => {
    const a = await createTask(db, owner.id, roomId, { title: "First", assigneeId: member.id });
    await new Promise((r) => setTimeout(r, 3));
    await createTask(db, owner.id, roomId, { title: "Second" });
    if (!a.ok) throw new Error("expected success");

    expect(await updateTask(db, owner.id, a.task.id, { assigneeId: null })).toMatchObject({ ok: true, task: { assignee: null } });
    expect((await listTasks(db, member.id, roomId))?.map((t) => t.title)).toEqual(["First", "Second"]);
  });

  it("refuses an empty or over-long title, and an assignee who is not in the Clan", async () => {
    expect(await createTask(db, owner.id, roomId, { title: "   " })).toEqual({ ok: false, error: "Give the task a title." });
    expect(await createTask(db, owner.id, roomId, { title: "x".repeat(201) })).toEqual({
      ok: false,
      error: "A title can be at most 200 characters.",
    });
    expect(await createTask(db, owner.id, roomId, { title: "Call the council", assigneeId: outsider.id })).toEqual({
      ok: false,
      error: "The assignee must be a member of this Clan.",
    });
    const t = await createTask(db, owner.id, roomId, { title: "Call the council" });
    if (!t.ok) throw new Error("expected success");
    expect(await updateTask(db, owner.id, t.task.id, { assigneeId: outsider.id })).toEqual({
      ok: false,
      error: "The assignee must be a member of this Clan.",
    });
    expect(await moveTask(db, owner.id, t.task.id, "archived" as never)).toEqual({ ok: false, error: "not_found" });
  });

  it("is closed to non-members, and a task is only reachable through its own Room", async () => {
    const t = await createTask(db, owner.id, roomId, { title: "Secret task" });
    if (!t.ok) throw new Error("expected success");

    expect(await listTasks(db, outsider.id, roomId)).toBeNull();
    expect(await createTask(db, outsider.id, roomId, { title: "Mine now" })).toEqual({ ok: false, error: "not_found" });
    expect(await updateTask(db, outsider.id, t.task.id, { title: "Hijacked" })).toEqual({ ok: false, error: "not_found" });
    expect(await moveTask(db, outsider.id, t.task.id, "done")).toEqual({ ok: false, error: "not_found" });
    expect(await deleteTask(db, outsider.id, t.task.id)).toEqual({ ok: false, error: "not_found" });
    expect(await listTasks(db, outsider.id, otherRoomId)).toHaveLength(0); // their own Clan's board is fine

    expect((await listTasks(db, member.id, roomId))?.map((x) => x.title)).toEqual(["Secret task"]);
  });
});
