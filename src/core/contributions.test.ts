import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, type User } from "./users";
import { createProblem } from "./problems";
import { contribute, getContributionSummary, withdrawContribution } from "./contributions";

let db: Db;
let close: () => Promise<void>;
let author: User;
let arun: User;
let problemId: string;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  author = await ensureUser(db, { authId: "test|priya", name: "Priya" });
  arun = await ensureUser(db, { authId: "test|arun", name: "Arun" });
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

describe("I face this too", () => {
  it("counts a member who faces the same Problem", async () => {
    expect(await contribute(db, arun.id, problemId, {})).toEqual({ ok: true });

    const summary = await getContributionSummary(db, problemId, arun.id);
    expect(summary.count).toBe(1);
    expect(summary.mine).toEqual({ experience: null });
  });

  it("keeps one Contribution per person; contributing again edits the written experience", async () => {
    await contribute(db, arun.id, problemId, {});
    await contribute(db, arun.id, problemId, { experience: "  I missed my exam bus twice.  " });

    const summary = await getContributionSummary(db, problemId, arun.id);
    expect(summary.count).toBe(1);
    expect(summary.mine).toEqual({ experience: "I missed my exam bus twice." });
    expect(summary.experiences).toEqual([
      expect.objectContaining({ experience: "I missed my exam bus twice.", author: expect.objectContaining({ name: "Arun" }) }),
    ]);
  });

  it("lists only written experiences, newest first, while counting everyone", async () => {
    const meena = await ensureUser(db, { authId: "test|meena", name: "Meena" });
    const ravi = await ensureUser(db, { authId: "test|ravi", name: "Ravi" });
    await contribute(db, arun.id, problemId, { experience: "Happens every Monday." });
    await new Promise((r) => setTimeout(r, 3));
    await contribute(db, meena.id, problemId, {}); // one click, nothing written
    await new Promise((r) => setTimeout(r, 3));
    await contribute(db, ravi.id, problemId, { experience: "Same at my college in Madurai." });

    const summary = await getContributionSummary(db, problemId, null);
    expect(summary.count).toBe(3);
    expect(summary.mine).toBeNull();
    expect(summary.experiences.map((e) => e.author.name)).toEqual(["Ravi", "Arun"]);
  });

  it("is refused for the Problem's own author", async () => {
    expect(await contribute(db, author.id, problemId, {})).toEqual({ ok: false, reason: "own_problem" });
    expect((await getContributionSummary(db, problemId, author.id)).count).toBe(0);
  });

  it("can be undone, and only removes the person's own Contribution", async () => {
    const meena = await ensureUser(db, { authId: "test|meena", name: "Meena" });
    await contribute(db, arun.id, problemId, { experience: "Happens every Monday." });
    await contribute(db, meena.id, problemId, {});

    expect(await withdrawContribution(db, arun.id, problemId)).toBe(true);
    expect(await withdrawContribution(db, arun.id, problemId)).toBe(false); // nothing left to undo

    const summary = await getContributionSummary(db, problemId, arun.id);
    expect(summary.count).toBe(1);
    expect(summary.mine).toBeNull();
    expect(summary.experiences).toEqual([]);
  });

  it("reports an unknown Problem as not found", async () => {
    expect(await contribute(db, arun.id, "not-a-uuid", {})).toEqual({ ok: false, reason: "not_found" });
    expect(await contribute(db, arun.id, "00000000-0000-4000-8000-000000000000", {})).toEqual({
      ok: false,
      reason: "not_found",
    });
  });

  it("refuses a written experience over 2000 characters and keeps what was there", async () => {
    await contribute(db, arun.id, problemId, { experience: "Happens every Monday." });
    expect(await contribute(db, arun.id, problemId, { experience: "a".repeat(2001) })).toEqual({
      ok: false,
      errors: { experience: "Your experience can be at most 2000 characters." },
    });
    expect((await getContributionSummary(db, problemId, arun.id)).mine).toEqual({ experience: "Happens every Monday." });
  });

  it("counts a line break as one character, the way the text box does", async () => {
    const text = "a".repeat(1990) + "\r\nb".repeat(5); // browsers send CRLF; 2000 characters as typed
    expect(await contribute(db, arun.id, problemId, { experience: text })).toEqual({ ok: true });
    expect((await getContributionSummary(db, problemId, arun.id)).mine?.experience).toBe(text.replaceAll("\r\n", "\n"));
  });

  it("saving the same experience again does not move it to the top", async () => {
    const meena = await ensureUser(db, { authId: "test|meena", name: "Meena" });
    await contribute(db, arun.id, problemId, { experience: "Happens every Monday." });
    await new Promise((r) => setTimeout(r, 3));
    await contribute(db, meena.id, problemId, { experience: "Every night after 10pm." });
    await new Promise((r) => setTimeout(r, 3));
    await contribute(db, arun.id, problemId, { experience: "Happens every Monday." });

    const summary = await getContributionSummary(db, problemId, null);
    expect(summary.experiences.map((e) => e.author.name)).toEqual(["Meena", "Arun"]);
  });
});
