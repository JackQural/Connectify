import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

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
