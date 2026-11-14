import { and, asc, eq } from "drizzle-orm";
import type { Person } from "./clans";
import { schema, type Db } from "./db";
import { ALLOWED_FILE_TYPES, FILE_ERRORS, FILE_LIMITS, type FileErrorCode } from "./file-rules";
import { isUuid } from "./problems";
import { memberRoom } from "./rooms";

/**
 * Files shared in a Room. The core keeps the records and the rules; the server's storage module
 * keeps the bytes under `storageKey`. Privacy is the same single membership join as chat and tasks.
 */

const { roomFiles, rooms, clans, clanMembers, users } = schema;

export type FileMeta = { name: string; contentType: string; size: number };
export type FileView = FileMeta & { id: string; roomId: string; storageKey: string; uploader: Person | null; createdAt: Date };

export type FileCheck = { ok: true; value: FileMeta } | { ok: false; code: FileErrorCode; error: string };

const refuse = (code: FileErrorCode): FileCheck => ({ ok: false, code, error: FILE_ERRORS[code] });

/** Size, type and name rules, usable before any bytes are stored. */
export function checkFile(meta: FileMeta): FileCheck {
  const name = typeof meta.name === "string" ? meta.name.trim().replace(/[\\/]+/g, "_").slice(0, 200) : "";
  if (!name) return refuse("name");
  if (!Number.isInteger(meta.size) || meta.size <= 0) return refuse("empty");
  if (meta.size > FILE_LIMITS.maxBytes) return refuse("size");
  if (!ALLOWED_FILE_TYPES.has(meta.contentType)) return refuse("type");
  return { ok: true, value: { name, contentType: meta.contentType, size: meta.size } };
}

const fileSelect = { file: roomFiles, uploader: users };
const toView = (r: { file: typeof roomFiles.$inferSelect; uploader: typeof users.$inferSelect | null }): FileView => ({
  id: r.file.id,
  roomId: r.file.roomId,
  name: r.file.name,
  contentType: r.file.contentType,
  size: r.file.size,
  storageKey: r.file.storageKey,
  uploader: r.uploader ? { id: r.uploader.id, name: r.uploader.name, avatarUrl: r.uploader.avatarUrl } : null,
  createdAt: r.file.createdAt,
});

/** The Room's files, oldest first, or null for non-members. */
export async function listFiles(db: Db, userId: string, roomId: string): Promise<FileView[] | null> {
  if (!(await memberRoom(db, userId, roomId))) return null;
  const rows = await db
    .select(fileSelect)
    .from(roomFiles)
    .leftJoin(users, eq(users.id, roomFiles.uploaderId))
    .where(eq(roomFiles.roomId, roomId))
    .orderBy(asc(roomFiles.createdAt), asc(roomFiles.id));
  return rows.map(toView);
}

export type AddFileResult = { ok: true; file: FileView } | { ok: false; error: string };

/** Records an upload whose bytes are already stored under `storageKey`. Call checkFile first to fail before storing. */
export async function addFile(db: Db, userId: string, roomId: string, input: FileMeta & { storageKey: string }): Promise<AddFileResult> {
  const checked = checkFile(input);
  if (!checked.ok) return { ok: false, error: checked.error };
  const room = await memberRoom(db, userId, roomId);
  if (!room) return { ok: false, error: "not_found" };
  const [row] = await db
    .insert(roomFiles)
    .values({ roomId, uploaderId: userId, ...checked.value, storageKey: input.storageKey })
    .returning();
  return { ok: true, file: toView({ file: row, uploader: room.viewer }) };
}

/** The file record if the caller may see it (active member of the Room's Clan), with who owns the Clan. */
async function memberFile(db: Db, userId: string, fileId: string) {
  if (!isUuid(fileId)) return null;
  const [row] = await db
    .select({ ...fileSelect, ownerId: clans.ownerId })
    .from(roomFiles)
    .innerJoin(rooms, eq(rooms.id, roomFiles.roomId))
    .innerJoin(clans, eq(clans.id, rooms.clanId))
    .innerJoin(clanMembers, and(eq(clanMembers.clanId, rooms.clanId), eq(clanMembers.userId, userId), eq(clanMembers.status, "active")))
    .leftJoin(users, eq(users.id, roomFiles.uploaderId))
    .where(eq(roomFiles.id, fileId));
  return row ?? null;
}

/** For downloads: the record (with its storage key) or null for non-members. */
export async function getFile(db: Db, userId: string, fileId: string): Promise<FileView | null> {
  const row = await memberFile(db, userId, fileId);
  return row ? toView(row) : null;
}

export type RemoveFileResult = { ok: true; storageKey: string } | { ok: false; error: "not_found" | "not_allowed" };

/** The uploader or the Clan Owner removes the record; the caller then deletes the bytes at `storageKey`. */
export async function removeFile(db: Db, userId: string, fileId: string): Promise<RemoveFileResult> {
  const row = await memberFile(db, userId, fileId);
  if (!row) return { ok: false, error: "not_found" };
  if (row.file.uploaderId !== userId && row.ownerId !== userId) return { ok: false, error: "not_allowed" };
  await db.delete(roomFiles).where(eq(roomFiles.id, fileId));
  return { ok: true, storageKey: row.file.storageKey };
}
