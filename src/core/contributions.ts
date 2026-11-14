import { and, count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { schema, type Db } from "./db";
import { LIMITS } from "./problem-rules";
import { isUuid } from "./problems";

const { contributions } = schema;

export type ContributionInput = { experience?: string | null };

export type ContributeResult =
  | { ok: true }
  | { ok: false; reason: "not_found" | "own_problem" }
  | { ok: false; errors: { experience: string } };

export type WrittenExperience = {
  id: string;
  experience: string;
  author: { id: string; name: string; avatarUrl: string | null };
  updatedAt: Date;
};

export type ContributionSummary = {
  count: number;
  experiences: WrittenExperience[];
  mine: { experience: string | null } | null;
};

/** The Problem page shows the most recent written experiences. */
export const EXPERIENCES_SHOWN = 50;

/**
 * "I face this too". One per person per Problem: calling it again edits the written experience
 * (or clears it when empty) instead of adding a second one. Undo is withdrawContribution.
 */
export async function contribute(
  db: Db,
  userId: string,
  problemId: string,
  input: ContributionInput,
): Promise<ContributeResult> {
  // Browsers send line breaks as CRLF; store and measure them as one character, like the text box does.
  const experience =
    (typeof input.experience === "string" ? input.experience.replace(/\r\n?/g, "\n").trim() : "") || null;
  if (experience && experience.length > LIMITS.experience.max)
    return { ok: false, errors: { experience: `Your experience can be at most ${LIMITS.experience.max} characters.` } };

  if (!isUuid(problemId)) return { ok: false, reason: "not_found" };
  const [problem] = await db
    .select({ authorId: schema.problems.authorId })
    .from(schema.problems)
    .where(eq(schema.problems.id, problemId));
  if (!problem) return { ok: false, reason: "not_found" };
  if (problem.authorId === userId) return { ok: false, reason: "own_problem" };

  try {
    await db
      .insert(contributions)
      .values({ problemId, userId, experience })
      .onConflictDoUpdate({
        target: [contributions.problemId, contributions.userId],
        set: { experience, updatedAt: sql`now()` },
        // Saving the same text again changes nothing, so it keeps its place in the list.
        setWhere: sql`${contributions.experience} is distinct from excluded.experience`,
      });
  } catch (error) {
    // The Problem was deleted between the check above and the insert.
    if (isForeignKeyViolation(error)) return { ok: false, reason: "not_found" };
    throw error;
  }
  return { ok: true };
}

function isForeignKeyViolation(error: unknown): boolean {
  for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === "23503") return true;
  }
  return false;
}

/** Undo "I face this too". Only ever removes the caller's own Contribution. */
export async function withdrawContribution(db: Db, userId: string, problemId: string): Promise<boolean> {
  if (!isUuid(problemId)) return false;
  const removed = await db
    .delete(contributions)
    .where(and(eq(contributions.problemId, problemId), eq(contributions.userId, userId)))
    .returning({ id: contributions.id });
  return removed.length > 0;
}

export async function getContributionSummary(
  db: Db,
  problemId: string,
  viewerId: string | null,
): Promise<ContributionSummary> {
  if (!isUuid(problemId)) return { count: 0, experiences: [], mine: null };
  const ofProblem = eq(contributions.problemId, problemId);

  // Three small independent reads, sent together.
  const [[{ total }], written, [own]] = await Promise.all([
    db.select({ total: count() }).from(contributions).where(ofProblem),
    db
      .select({
        id: contributions.id,
        experience: contributions.experience,
        updatedAt: contributions.updatedAt,
        authorId: schema.users.id,
        authorName: schema.users.name,
        authorAvatar: schema.users.avatarUrl,
      })
      .from(contributions)
      .innerJoin(schema.users, eq(schema.users.id, contributions.userId))
      .where(and(ofProblem, isNotNull(contributions.experience)))
      .orderBy(desc(contributions.updatedAt), desc(contributions.id))
      .limit(EXPERIENCES_SHOWN),
    viewerId
      ? db
          .select({ experience: contributions.experience })
          .from(contributions)
          .where(and(ofProblem, eq(contributions.userId, viewerId)))
      : Promise.resolve([]),
  ]);

  const experiences = written.map((r) => ({
    id: r.id,
    experience: r.experience ?? "",
    author: { id: r.authorId, name: r.authorName, avatarUrl: r.authorAvatar },
    updatedAt: r.updatedAt,
  }));
  const mine = own ?? null;
  return { count: total, experiences, mine };
}
