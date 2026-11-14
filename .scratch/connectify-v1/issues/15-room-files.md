# 15: Room files

**What to build:** Clan members upload and share files inside a Room; only members can see or download them.

**Blocked by:** 14

**Status:** done

- [x] Upload, list, download and delete files in a Room
- [x] Files are private to Clan members (storage access rules enforced)
- [x] Size/type limits with a clear message
- [x] Domain tests cover: member upload, non-member refused

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. Files tab at `/clans/<clan>/rooms/<room>/files`. Up to 10 MB; images, PDF, text, CSV, Markdown and Office documents (`src/core/file-rules.ts`). Refusals are short codes in the redirect URL that the page maps to fixed sentences, so a crafted link cannot inject its own text.
- **Storage port** (`src/server/storage.ts`): `put / get / remove` with two drivers. `local` writes under `UPLOADS_DIR` (default `.data/uploads`; tests use `.data/e2e-uploads`, wiped per run). `supabase` uses a **private** bucket with the server-side service-role key (docs/setup.md §8). The driver follows `DB_DRIVER` unless `STORAGE_DRIVER` says otherwise. The Supabase driver is written but **unverified** until a real project is configured, like Google/GitHub sign-in.
- **Access rules:** the bucket is never public. Downloads stream through our route, which checks membership first (`getFile` joins the record → Room → caller's active membership). Uploads check membership before any bytes are stored; a Content-Length far above the limit is refused before the body is read. The core records metadata only; the route stores bytes under a random key, then records, and deletes the bytes if recording fails.
- Delete: the uploader or the Clan Owner. The record goes first, then the bytes (an orphaned blob is harmless; a dangling link is not).
- Tests: `src/core/files.test.ts` (rules, member upload, non-member refused, delete rights) and `e2e/room-tools.spec.ts` (wrong type refused, upload, exact bytes downloaded by a member, 404 for an outsider, delete rights).
