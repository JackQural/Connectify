import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Where uploaded bytes live. The core only knows storage keys; this module knows where they point.
 * Drivers: "local" (a folder on disk, used in local mode and tests) and "supabase" (a private
 * Supabase Storage bucket, server-side key). Downloads always stream through our server, which does
 * the membership check, so the bucket itself is never public.
 */
export type Storage = {
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  remove(key: string): Promise<void>;
};

/** Keys look like rooms/<roomId>/<uuid>-<name>; anything else is refused before touching storage. */
const SAFE_KEY = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;
function assertKey(key: string) {
  if (!SAFE_KEY.test(key) || key.includes("..")) throw new Error(`Refusing unsafe storage key: ${key}`);
}

function localStorage(root: string): Storage {
  const base = path.resolve(/*turbopackIgnore: true*/ root);
  const file = (key: string) => {
    assertKey(key);
    return path.join(base, key);
  };
  return {
    async put(key, bytes) {
      const target = file(key);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, bytes, { flag: "wx" }); // never overwrite: keys are unique
    },
    async get(key) {
      try {
        return new Uint8Array(await readFile(file(key)));
      } catch (error) {
        if ((error as { code?: string }).code === "ENOENT") return null;
        throw error;
      }
    },
    async remove(key) {
      await rm(file(key), { force: true });
    },
  };
}

/** Not yet verified against a real project: needs the bucket created and SUPABASE_SERVICE_ROLE_KEY set (docs/setup.md). */
function supabaseStorage(bucket: string): Storage {
  const client = async () => {
    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Supabase storage needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
    return createClient(url, key, { auth: { persistSession: false } }).storage.from(bucket);
  };
  return {
    async put(key, bytes, contentType) {
      assertKey(key);
      const { error } = await (await client()).upload(key, bytes, { contentType, upsert: false });
      if (error) throw error;
    },
    async get(key) {
      assertKey(key);
      const { data, error } = await (await client()).download(key);
      if (error) {
        // Only a missing object is "null"; a bad key, missing bucket or network failure must surface.
        const status = Number((error as { statusCode?: string | number }).statusCode);
        if (status === 404 || /not found/i.test(error.message)) return null;
        throw error;
      }
      return new Uint8Array(await data.arrayBuffer());
    },
    async remove(key) {
      assertKey(key);
      const { error } = await (await client()).remove([key]);
      if (error) throw error;
    },
  };
}

let cached: Storage | undefined;

/** Local disk when running on PGlite (local mode, tests); Supabase Storage otherwise, unless STORAGE_DRIVER says. */
export function getStorage(): Storage {
  if (cached) return cached;
  const driver = process.env.STORAGE_DRIVER ?? (process.env.DB_DRIVER === "pglite" ? "local" : "supabase");
  if (driver !== "local" && driver !== "supabase") throw new Error(`STORAGE_DRIVER must be "local" or "supabase", not "${driver}"`);
  cached =
    driver === "local"
      ? localStorage(process.env.UPLOADS_DIR ?? ".data/uploads")
      : supabaseStorage(process.env.SUPABASE_STORAGE_BUCKET ?? "room-files");
  return cached;
}
