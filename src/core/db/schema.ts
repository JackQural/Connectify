import { index, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { FREQUENCIES, IMPACTS } from "../problem-rules";

/**
 * A person using Connectify. Created on first sign-in.
 * `authId` is the id given by the auth provider (Supabase Auth, or the test sign-in).
 */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  authId: text("auth_id").notNull().unique(),
  name: text("name").notNull(),
  email: text("email"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}).enableRLS(); // server code uses the owner role; browsers get no direct access

export const problemFrequency = pgEnum("problem_frequency", FREQUENCIES);
export const problemImpact = pgEnum("problem_impact", IMPACTS);

/** A real-world problem someone experiences. Always public. */
export const problems = pgTable(
  "problems",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    whoExperiences: text("who_experiences").notNull(),
    workaround: text("workaround"),
    frequency: problemFrequency("frequency").notNull(),
    impact: problemImpact("impact").notNull(),
    // Millisecond precision so feed cursors (JS Dates) match rows exactly.
    createdAt: timestamp("created_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
  },
  (t) => [index("problems_latest_idx").on(t.createdAt.desc(), t.id.desc())],
).enableRLS();

/** A topic label, stored normalised (lowercase, hyphenated). */
export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
}).enableRLS();

export const problemTags = pgTable(
  "problem_tags",
  {
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.problemId, t.tagId] }), index("problem_tags_tag_idx").on(t.tagId)],
).enableRLS();

/**
 * "I face this too": one per (user, Problem), with an optional written experience.
 * The unique index makes "one per user" hold even when two clicks race.
 */
export const contributions = pgTable(
  "contributions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    experience: text("experience"),
    createdAt: timestamp("created_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("contributions_problem_user_idx").on(t.problemId, t.userId),
    index("contributions_problem_recent_idx").on(t.problemId, t.updatedAt.desc()),
    index("contributions_user_idx").on(t.userId),
  ],
).enableRLS();

/**
 * Admin-tunable values (Validated thresholds, later Trending weights, …), one row per key.
 * Code defaults in core/settings.ts apply when a row is missing.
 */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
}).enableRLS();

/**
 * Activity log that feeds Trending. Any feature adds rows with its own `kind`
 * ("contribution", later "solution", "room_opened", …); the ranking never lists kinds.
 */
export const activities = pgTable(
  "activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true, precision: 3 }).notNull().defaultNow(),
  },
  (t) => [
    index("activities_recent_idx").on(t.createdAt.desc()),
    index("activities_problem_kind_actor_idx").on(t.problemId, t.kind, t.actorId),
  ],
).enableRLS();
