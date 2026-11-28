import { and, eq, inArray, like } from "drizzle-orm";
import { schema, type Db } from "../db";
import type { EmbeddingProvider } from "../embeddings";
import { contribute } from "../contributions";
import { recordActivity } from "../trending";
import { createProblem } from "../problems";
import { embedMissing } from "../similarity";
import { ensureUser } from "../users";
import { SAMPLE_PEOPLE, SAMPLE_PROBLEMS } from "./problems";

/**
 * Sample data for private testing and launch: realistic Problems by sample people, some of them
 * faced by others (a few enough to be Validated), all embedded so related Problems work.
 *
 * Every sample person has an auth id starting with `sample|`; removing them removes everything
 * they made (Problems, Contributions, …) through the database's cascades.
 */
export const SAMPLE_AUTH_PREFIX = "sample|";

const STORIES = [
  "Same here. It happened to me twice this month.",
  "We face exactly this in our area too, nobody fixes it.",
  "This costs my family time and money every week.",
  "I complained last year and nothing changed.",
];

/** Deterministic "random" in [0, 1) from a number, so every run makes the same choices. */
const rand = (n: number) => {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

export type SampleLoadResult = { people: number; problemsCreated: number; contributions: number; embedded: number };

/** Loads (or tops up) the sample data. Running it again adds nothing that already exists. */
export async function loadSampleData(db: Db, provider: EmbeddingProvider): Promise<SampleLoadResult> {
  const people = [];
  for (const name of SAMPLE_PEOPLE) {
    const user = await ensureUser(db, { authId: `${SAMPLE_AUTH_PREFIX}${name.toLowerCase().replace(/\s+/g, "-")}`, name });
    if (!user.onboardedAt) await db.update(schema.users).set({ onboardedAt: new Date() }).where(eq(schema.users.id, user.id));
    people.push(user);
  }
  const ids = people.map((p) => p.id);

  // Existing sample Problems, by title, so a second run skips them.
  const existing = new Set(
    (await db.select({ title: schema.problems.title }).from(schema.problems).where(inArray(schema.problems.authorId, ids))).map((r) => r.title),
  );

  let problemsCreated = 0;
  let contributions = 0;
  for (const [i, [title, description, whoExperiences, workaround, frequency, impact, tags]] of SAMPLE_PROBLEMS.entries()) {
    if (existing.has(title)) continue;
    const author = people[i % people.length];
    const created = await createProblem(db, author.id, { title, description, whoExperiences, workaround, frequency, impact, tags });
    if (!created.ok) throw new Error(`Sample Problem "${title}" is invalid: ${JSON.stringify(created.errors)}`);
    problemsCreated++;

    // Roughly every fifth Problem is faced by most people, with stories: enough to be Validated.
    const popular = i % 5 === 0;
    const count = popular ? people.length - 1 : Math.floor(rand(i) * 7);
    const others = people.filter((p) => p.id !== author.id);
    for (let k = 0; k < count; k++) {
      const person = others[(i + k) % others.length];
      const experience = popular ? (k < 4 ? STORIES[k] : null) : rand(i * 31 + k) < 0.3 ? STORIES[(i + k) % STORIES.length] : null;
      const result = await contribute(db, person.id, created.problem.id, { experience });
      if (result.ok) contributions++;
    }
    // Spread a little activity over the past week, so Trending has something to rank.
    if (rand(i * 7) < 0.4) {
      await recordActivity(db, { problemId: created.problem.id, kind: "contribution", actorId: author.id, at: new Date(Date.now() - rand(i * 13) * 6 * 864e5) });
    }
  }

  const embedded = await embedMissing(db, provider);
  return { people: people.length, problemsCreated, contributions, embedded };
}

/** Removes every sample person and everything they made. Real people's data is never touched. */
export async function removeSampleData(db: Db): Promise<{ people: number }> {
  const removed = await db
    .delete(schema.users)
    .where(and(like(schema.users.authId, `${SAMPLE_AUTH_PREFIX}%`)))
    .returning({ id: schema.users.id });
  return { people: removed.length };
}
