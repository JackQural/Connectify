import { and, count, eq, inArray, ne, sql, type SQL } from "drizzle-orm";
import { schema, type Db } from "./db";
import type { Settings } from "./settings";

/**
 * Validated is never stored: it is worked out from Contributions every time, so undoing a
 * Contribution or changing a threshold takes effect at once and can never drift.
 *
 * The rule lives in exactly one place, `validatedRule`, used both to flag single Problems and
 * to filter the Validated feed, so the badge and the tab can never disagree.
 */

const { contributions, problems } = schema;

const people = count();
const written = count(contributions.experience);

/** Enough people face it, and enough of them wrote their experience. */
const validatedRule = (s: Settings): SQL<boolean> =>
  sql<boolean>`(${people} >= ${s.validated_min_people} and ${written} >= ${s.validated_min_written})`;

/** Contributions grouped per Problem. The author is left out here too, even though contribute() refuses them. */
function grouped(db: Db, s: Settings, where?: SQL) {
  return db
    .select({ problemId: contributions.problemId, people, validated: validatedRule(s) })
    .from(contributions)
    .innerJoin(problems, eq(problems.id, contributions.problemId))
    .where(and(ne(contributions.userId, problems.authorId), where))
    .groupBy(contributions.problemId);
}

export type Facing = { people: number; validated: boolean };

export async function facingCounts(db: Db, problemIds: string[], s: Settings): Promise<Map<string, Facing>> {
  if (problemIds.length === 0) return new Map();
  const rows = await grouped(db, s, inArray(contributions.problemId, problemIds));
  return new Map(rows.map((r) => [r.problemId, { people: r.people, validated: Boolean(r.validated) }]));
}

/** Ids of the Problems that are Validated, as a subquery for filtering a feed. */
export function validatedProblemIds(db: Db, s: Settings) {
  return db
    .select({ problemId: contributions.problemId })
    .from(contributions)
    .innerJoin(problems, eq(problems.id, contributions.problemId))
    .where(ne(contributions.userId, problems.authorId))
    .groupBy(contributions.problemId)
    .having(validatedRule(s));
}
