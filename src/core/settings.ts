import { sql } from "drizzle-orm";
import { schema, type Db } from "./db";

/**
 * Every admin-tunable value with its default. The database row wins when present; migrations
 * seed the rows, so these defaults only cover a missing row. To change a live default, change the
 * value through updateSetting (or a migration), not just here.
 */
export const SETTING_DEFAULTS = {
  validated_min_people: 10,
  validated_min_written: 3,
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, number>;

const isSettingKey = (key: string): key is SettingKey => Object.hasOwn(SETTING_DEFAULTS, key);
const isValidValue = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1;

/** Current settings: stored values over code defaults. A broken stored value falls back to the default. */
export async function getSettings(db: Db): Promise<Settings> {
  const rows = await db.select().from(schema.settings);
  const result: Settings = { ...SETTING_DEFAULTS };
  for (const { key, value } of rows) {
    if (isSettingKey(key) && isValidValue(value)) result[key] = value;
  }
  return result;
}

export type UpdateSettingResult = { ok: true } | { ok: false; error: string };

/** Changes one setting. Admin-only access is checked by the caller (ticket 27). */
export async function updateSetting(db: Db, key: string, value: unknown): Promise<UpdateSettingResult> {
  if (!isSettingKey(key)) return { ok: false, error: "Unknown setting." };
  if (!isValidValue(value)) return { ok: false, error: "Use a whole number of at least 1." };
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: sql`now()` } });
  return { ok: true };
}
