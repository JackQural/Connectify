import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, getUserByAuthId, type User } from "./users";
import { getProfilePicks, listPickOptions, savePicks } from "./profiles";

let db: Db;
let close: () => Promise<void>;
let priya: User;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  priya = await ensureUser(db, { authId: "test|priya", name: "Priya" });
});
afterEach(async () => {
  await close();
});

describe("skills and interests", () => {
  it("come from fixed lists in the database", async () => {
    const options = await listPickOptions(db);
    expect(options.skills.length).toBeGreaterThanOrEqual(10);
    expect(options.interests.length).toBeGreaterThanOrEqual(10);
    expect(options.skills.map((s) => s.name)).toContain("Web development");
    expect(options.interests.map((i) => i.name)).toContain("Transport");
  });

  it("are empty for a new member, who has not finished onboarding yet", async () => {
    expect(await getProfilePicks(db, priya.id)).toEqual({ skills: [], interests: [] });
    expect((await getUserByAuthId(db, "test|priya"))?.onboardedAt).toBeNull();
  });

  it("are saved by onboarding, which is then complete, and can be changed later", async () => {
    const { skills, interests } = await listPickOptions(db);
    const result = await savePicks(db, priya.id, { skillIds: [skills[0].id, skills[1].id], interestIds: [interests[0].id] });
    expect(result).toEqual({ ok: true });

    const picks = await getProfilePicks(db, priya.id);
    expect((await getUserByAuthId(db, "test|priya"))?.onboardedAt).not.toBeNull();
    expect(picks.skills.map((s) => s.name)).toEqual([skills[0].name, skills[1].name]);
    expect(picks.interests.map((i) => i.name)).toEqual([interests[0].name]);

    await savePicks(db, priya.id, { skillIds: [skills[2].id], interestIds: [interests[1].id, interests[2].id] });
    const changed = await getProfilePicks(db, priya.id);
    expect(changed.skills.map((s) => s.name)).toEqual([skills[2].name]);
    expect(changed.interests.map((i) => i.name)).toEqual([interests[1].name, interests[2].name]);
  });

  it("need at least one of each, at most ten, and only ids from the lists", async () => {
    const { skills, interests } = await listPickOptions(db);
    expect(await savePicks(db, priya.id, { skillIds: [], interestIds: [interests[0].id] })).toEqual({
      ok: false,
      errors: { skills: "Pick at least one skill." },
    });
    expect(await savePicks(db, priya.id, { skillIds: [skills[0].id], interestIds: [] })).toEqual({
      ok: false,
      errors: { interests: "Pick at least one interest." },
    });
    expect(await savePicks(db, priya.id, { skillIds: skills.slice(0, 11).map((s) => s.id), interestIds: [interests[0].id] })).toEqual({
      ok: false,
      errors: { skills: "Pick at most 10 skills." },
    });
    expect(await savePicks(db, priya.id, { skillIds: ["00000000-0000-4000-8000-000000000000"], interestIds: [interests[0].id] })).toEqual({
      ok: false,
      errors: { skills: "Choose skills from the list." },
    });
    expect((await getUserByAuthId(db, "test|priya"))?.onboardedAt).toBeNull(); // nothing was saved
  });
});
