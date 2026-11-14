import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, type User } from "./users";
import { createProblem } from "./problems";
import { addComment, deleteComment, editComment, listComments } from "./comments";

let db: Db;
let close: () => Promise<void>;
let author: User;
let arun: User;
let meena: User;
let problemId: string;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  author = await ensureUser(db, { authId: "test|priya", name: "Priya" });
  arun = await ensureUser(db, { authId: "test|arun", name: "Arun" });
  meena = await ensureUser(db, { authId: "test|meena", name: "Meena" });
  const created = await createProblem(db, author.id, {
    title: "Bus timings are never updated",
    description: "The college bus app shows old timings, so students miss the bus every week.",
    whoExperiences: "College students",
    frequency: "weekly",
    impact: "high",
    tags: ["transport"],
  });
  if (!created.ok) throw new Error("setup failed");
  problemId = created.problem.id;
});
afterEach(async () => {
  await close();
});

describe("comments on a Problem", () => {
  it("form a thread oldest first, with the commenter's name", async () => {
    const first = await addComment(db, arun.id, problemId, "  Which route is this about?  ");
    if (!first.ok) throw new Error("expected success");
    expect(first.comment).toMatchObject({ body: "Which route is this about?", author: { name: "Arun" } });
    await new Promise((r) => setTimeout(r, 3));
    await addComment(db, author.id, problemId, "Route 12, from the main gate.");

    const thread = await listComments(db, problemId);
    expect(thread.map((c) => [c.author.name, c.body])).toEqual([
      ["Arun", "Which route is this about?"],
      ["Priya", "Route 12, from the main gate."],
    ]);
  });

  it("refuse an empty or over-long comment, or one on a Problem that does not exist", async () => {
    expect(await addComment(db, arun.id, problemId, "   ")).toEqual({ ok: false, error: "Write something first." });
    expect(await addComment(db, arun.id, problemId, "x".repeat(2001))).toEqual({
      ok: false,
      error: "A comment can be at most 2000 characters.",
    });
    expect(await addComment(db, arun.id, "00000000-0000-4000-8000-000000000000", "Hello")).toEqual({ ok: false, error: "not_found" });
  });

  it("can be edited or deleted by the commenter only", async () => {
    const added = await addComment(db, arun.id, problemId, "Which route?");
    if (!added.ok) throw new Error("expected success");

    expect(await editComment(db, meena.id, added.comment.id, "Hijacked")).toEqual({ ok: false, error: "not_found" });
    expect(await editComment(db, author.id, added.comment.id, "Hijacked")).toEqual({ ok: false, error: "not_found" }); // the Problem's author is not special here
    expect(await editComment(db, arun.id, added.comment.id, "Which route is it?")).toMatchObject({ ok: true, comment: { body: "Which route is it?" } });
    expect((await listComments(db, problemId))[0].editedAt).not.toBeNull();

    expect(await deleteComment(db, meena.id, added.comment.id)).toBe(false);
    expect(await deleteComment(db, arun.id, added.comment.id)).toBe(true);
    expect(await listComments(db, problemId)).toEqual([]);
  });
});
