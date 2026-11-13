import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export { schema };

/**
 * The database handle every core function takes as its first argument.
 * Works with both drivers we use: postgres-js (Supabase, production) and PGlite (tests).
 */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
