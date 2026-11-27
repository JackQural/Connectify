import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, type User } from "./users";
import { createProblem } from "./problems";
import { addFileAttachment, addLink, listAttachments, removeAttachment } from "./attachments";

let db: Db;
let close: () => Promise<void>;
let author: User;
let other: User;
let problemId: string;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  author = await ensureUser(db, { authId: "test|priya", name: "Priya" });
  other = await ensureUser(db, { authId: "test|arun", name: "Arun" });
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

const png = { name: "timetable.png", contentType: "image/png", size: 20_000, storageKey: "problems/p/one.png" };

describe("Problem attachments", () => {
  it("let the author add links and files, listed oldest first", async () => {
    const link = await addLink(db, author.id, problemId, { url: "https://example.com/bus-app", label: "  The bus app  " });
    if (!link.ok) throw new Error("expected success");
    expect(link.attachment).toMatchObject({ kind: "link", url: "https://example.com/bus-app", name: "The bus app" });
    await new Promise((r) => setTimeout(r, 3));
    const file = await addFileAttachment(db, author.id, problemId, png);
    if (!file.ok) throw new Error("expected success");
    expect(file.attachment).toMatchObject({ kind: "file", name: "timetable.png", contentType: "image/png", size: 20_000 });

    expect((await listAttachments(db, problemId)).map((a) => [a.kind, a.name])).toEqual([
      ["link", "The bus app"],
      ["file", "timetable.png"],
    ]);
  });

  it("use the link's address as its name when no label is given, and refuse non-https links", async () => {
    const link = await addLink(db, author.id, problemId, { url: " https://data.gov.in/bus-routes " });
    expect(link).toMatchObject({ ok: true, attachment: { name: "data.gov.in/bus-routes" } });
    expect(await addLink(db, author.id, problemId, { url: "javascript:alert(1)" })).toEqual({ ok: false, error: "Links must start with https://." });
    expect(await addLink(db, author.id, problemId, { url: "http://example.com" })).toEqual({ ok: false, error: "Links must start with https://." });
    expect(await addLink(db, author.id, problemId, { url: "https://example.com", label: "x".repeat(201) })).toEqual({
      ok: false,
      error: "A label can be at most 200 characters.",
    });
  });

  it("apply the file rules", async () => {
    expect(await addFileAttachment(db, author.id, problemId, { ...png, contentType: "application/x-msdownload" })).toEqual({
      ok: false,
      error: "Only images, PDFs, text, CSV and Office documents can be shared.",
    });
  });

  it("are the author's alone to add or remove; others get not found", async () => {
    expect(await addLink(db, other.id, problemId, { url: "https://example.com" })).toEqual({ ok: false, error: "not_found" });
    expect(await addFileAttachment(db, other.id, problemId, png)).toEqual({ ok: false, error: "not_found" });

    const file = await addFileAttachment(db, author.id, problemId, png);
    if (!file.ok) throw new Error("expected success");
    expect(await removeAttachment(db, other.id, file.attachment.id)).toEqual({ ok: false, error: "not_found" });
    expect(await removeAttachment(db, author.id, file.attachment.id)).toEqual({ ok: true, storageKey: "problems/p/one.png" });
    expect(await listAttachments(db, problemId)).toEqual([]);

    const link = await addLink(db, author.id, problemId, { url: "https://example.com" });
    if (!link.ok) throw new Error("expected success");
    expect(await removeAttachment(db, author.id, link.attachment.id)).toEqual({ ok: true, storageKey: null });
  });

  it("stop at 10 per Problem", async () => {
    for (let i = 0; i < 10; i++) {
      const r = await addLink(db, author.id, problemId, { url: `https://example.com/${i}` });
      expect(r.ok).toBe(true);
    }
    expect(await addLink(db, author.id, problemId, { url: "https://example.com/11" })).toEqual({
      ok: false,
      error: "A Problem can have at most 10 attachments.",
    });
  });
});
