import { asc, eq, sql } from "drizzle-orm";
import { schema, type Db } from "./db";

/**
 * Skills and interests: fixed lists (seeded by migration, admin-editable later) that each person
 * picks from once at onboarding and may change from their profile. Saving the first time completes
 * onboarding (users.onboarded_at).
 */

const { users, skills, interests, userSkills, userInterests } = schema;

export type PickOption = { id: string; name: string };
export type PickOptions = { skills: PickOption[]; interests: PickOption[] };
export type PicksInput = { skillIds: string[]; interestIds: string[] };
export type SavePicksResult = { ok: true } | { ok: false; errors: Record<string, string> };

export const PICK_LIMITS = { min: 1, max: 10 } as const;

export async function listPickOptions(db: Db): Promise<PickOptions> {
  const [s, i] = await Promise.all([
    db.select({ id: skills.id, name: skills.name }).from(skills).orderBy(asc(skills.sortOrder), asc(skills.name)),
    db.select({ id: interests.id, name: interests.name }).from(interests).orderBy(asc(interests.sortOrder), asc(interests.name)),
  ]);
  return { skills: s, interests: i };
}

export async function getProfilePicks(db: Db, userId: string): Promise<PickOptions> {
  const [s, i] = await Promise.all([
    db
      .select({ id: skills.id, name: skills.name })
      .from(userSkills)
      .innerJoin(skills, eq(skills.id, userSkills.skillId))
      .where(eq(userSkills.userId, userId))
      .orderBy(asc(skills.sortOrder), asc(skills.name)),
    db
      .select({ id: interests.id, name: interests.name })
      .from(userInterests)
      .innerJoin(interests, eq(interests.id, userInterests.interestId))
      .where(eq(userInterests.userId, userId))
      .orderBy(asc(interests.sortOrder), asc(interests.name)),
  ]);
  return { skills: s, interests: i };
}

/** Checks one list of picks against its options; returns the error message, if any. */
function checkPicks(one: string, many: string, picked: string[], valid: Set<string>): string | null {
  if (picked.length < PICK_LIMITS.min) return `Pick at least one ${one}.`;
  if (picked.length > PICK_LIMITS.max) return `Pick at most ${PICK_LIMITS.max} ${many}.`;
  if (picked.some((id) => !valid.has(id))) return `Choose ${many} from the list.`;
  return null;
}

/** Replaces the person's skills and interests, all or nothing, and marks onboarding done. */
export async function savePicks(db: Db, userId: string, input: PicksInput): Promise<SavePicksResult> {
  const skillIds = [...new Set(input.skillIds)];
  const interestIds = [...new Set(input.interestIds)];
  const options = await listPickOptions(db);

  const errors: Record<string, string> = {};
  const skillErr = checkPicks("skill", "skills", skillIds, new Set(options.skills.map((s) => s.id)));
  if (skillErr) errors.skills = skillErr;
  const interestErr = checkPicks("interest", "interests", interestIds, new Set(options.interests.map((i) => i.id)));
  if (interestErr) errors.interests = interestErr;
  if (Object.keys(errors).length) return { ok: false, errors };

  await db.transaction(async (tx) => {
    await tx.delete(userSkills).where(eq(userSkills.userId, userId));
    await tx.insert(userSkills).values(skillIds.map((skillId) => ({ userId, skillId })));
    await tx.delete(userInterests).where(eq(userInterests.userId, userId));
    await tx.insert(userInterests).values(interestIds.map((interestId) => ({ userId, interestId })));
    await tx
      .update(users)
      .set({ onboardedAt: sql`coalesce(${users.onboardedAt}, now())`, updatedAt: sql`now()` })
      .where(eq(users.id, userId));
  });
  return { ok: true };
}
