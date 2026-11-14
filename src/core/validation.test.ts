import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, type User } from "./users";
import { createProblem, getProblem, listValidatedProblems } from "./problems";
import { contribute, withdrawContribution } from "./contributions";
import { getSettings, updateSetting } from "./settings";

let db: Db;
let close: () => Promise<void>;
let author: User;
let problemId: string;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  author = await ensureUser(db, { authId: "test|priya", name: "Priya" });
  problemId = await post("Bus timings are never updated");
});
afterEach(async () => {
  await close();
});

async function post(title: string, by: User = author): Promise<string> {
  const created = await createProblem(db, by.id, {
    title,
    description: "The college bus app shows old timings, so students miss the bus every week.",
    whoExperiences: "College students",
    frequency: "weekly",
    impact: "high",
    tags: ["transport"],
  });
  if (!created.ok) throw new Error("setup failed");
  return created.problem.id;
}

let nextPerson = 0;
/** `people` new members say they face the Problem; the first `written` of them write an experience. */
async function facedBy(id: string, people: number, written: number): Promise<User[]> {
  const users: User[] = [];
  for (let i = 0; i < people; i++) {
    const n = nextPerson++;
    const user = await ensureUser(db, { authId: `test|member-${n}`, name: `Member ${n}` });
    await contribute(db, user.id, id, { experience: i < written ? `It happens to me too (${n}).` : null });
    users.push(user);
  }
  return users;
}

const isValidated = async (id: string) => (await getProblem(db, id))?.validated;

describe("Validated Problems", () => {
  it("are Validated once 10 people face them and 3 of them wrote their experience", async () => {
    await facedBy(problemId, 9, 3);
    expect(await isValidated(problemId)).toBe(false);

    await facedBy(problemId, 1, 0);
    expect(await isValidated(problemId)).toBe(true);
    expect((await getProblem(db, problemId))?.facingCount).toBe(10);
  });

  it("need 3 written experiences, not just 10 clicks", async () => {
    const people = await facedBy(problemId, 10, 2);
    expect(await isValidated(problemId)).toBe(false);

    await contribute(db, people[9].id, problemId, { experience: "Missed the 8am bus again today." });
    expect(await isValidated(problemId)).toBe(true);
  });

  it("stop being Validated when someone undoes their Contribution", async () => {
    const people = await facedBy(problemId, 10, 3);
    expect(await isValidated(problemId)).toBe(true);

    await withdrawContribution(db, people[0].id, problemId); // one of the written ones
    expect(await isValidated(problemId)).toBe(false);
  });

  it("never count the author", async () => {
    await facedBy(problemId, 9, 3);
    await contribute(db, author.id, problemId, { experience: "I posted it and I face it." });
    expect(await isValidated(problemId)).toBe(false);
    expect((await getProblem(db, problemId))?.facingCount).toBe(9);
  });

  it("follow the thresholds in settings", async () => {
    expect(await getSettings(db)).toMatchObject({ validated_min_people: 10, validated_min_written: 3 });
    await facedBy(problemId, 5, 1);
    expect(await isValidated(problemId)).toBe(false);

    expect(await updateSetting(db, "validated_min_people", 5)).toEqual({ ok: true });
    expect(await updateSetting(db, "validated_min_written", 1)).toEqual({ ok: true });
    expect(await isValidated(problemId)).toBe(true);

    await updateSetting(db, "validated_min_people", 6);
    expect(await isValidated(problemId)).toBe(false);
  });

  it("are the only Problems in the Validated list, newest first, a page at a time", async () => {
    await updateSetting(db, "validated_min_people", 2);
    await updateSetting(db, "validated_min_written", 1);
    const older = problemId;
    await facedBy(older, 2, 1);
    await new Promise((r) => setTimeout(r, 3));
    const notYet = await post("Street lights off in our lane");
    await facedBy(notYet, 1, 1);
    await new Promise((r) => setTimeout(r, 3));
    const newer = await post("Ration shop closes without notice");
    await facedBy(newer, 3, 2);

    const first = await listValidatedProblems(db, { limit: 1 });
    expect(first.problems.map((p) => p.id)).toEqual([newer]);
    expect(first.problems[0].validated).toBe(true);
    const second = await listValidatedProblems(db, { limit: 1, cursor: first.nextCursor });
    expect(second.problems.map((p) => p.id)).toEqual([older]);
    expect(second.nextCursor).toBeNull();
  });

  it("refuse thresholds that are not whole numbers of at least 1", async () => {
    for (const bad of [0, -3, 2.5, "10", null]) {
      expect(await updateSetting(db, "validated_min_people", bad)).toEqual({
        ok: false,
        error: "Use a whole number of at least 1.",
      });
    }
    expect(await updateSetting(db, "no_such_setting", 4)).toEqual({ ok: false, error: "Unknown setting." });
    expect((await getSettings(db)).validated_min_people).toBe(10);
  });
});
