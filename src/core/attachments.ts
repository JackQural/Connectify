import { and, asc, count, eq } from "drizzle-orm";
import { schema, type Db } from "./db";
import { checkFile, type FileMeta } from "./files";
import { isUuid } from "./problems";

/**
 * Evidence on a Problem: links and uploaded files. Problems are public, so everyone sees them;
 * only the author adds or removes (matched on the Problem's author, like editing it).
 */

const { problemAttachments, problems } = schema;

export const ATTACHMENT_LIMITS = { perProblem: 10, label: { max: 200 } } as const;

export type AttachmentKind = "file" | "link";
export type AttachmentView = {
  id: string;
  problemId: string;
  kind: AttachmentKind;
  name: string;
  url: string | null;
  contentType: string | null;
  size: number | null;
  storageKey: string | null;
  createdAt: Date;
};
export type AttachmentResult = { ok: true; attachment: AttachmentView } | { ok: false; error: string };

const toView = (r: typeof problemAttachments.$inferSelect): AttachmentView => ({
  id: r.id,
  problemId: r.problemId,
  kind: r.kind,
  name: r.name,
  url: r.url,
  contentType: r.contentType,
  size: r.size,
  storageKey: r.storageKey,
  createdAt: r.createdAt,
});

export async function listAttachments(db: Db, problemId: string): Promise<AttachmentView[]> {
  if (!isUuid(problemId)) return [];
  const rows = await db
    .select()
    .from(problemAttachments)
    .where(eq(problemAttachments.problemId, problemId))
    .orderBy(asc(problemAttachments.createdAt), asc(problemAttachments.id));
  return rows.map(toView);
}

/** The author may add one more attachment; anyone else (or a missing Problem) gets not_found. */
async function authorMayAdd(db: Db, userId: string, problemId: string): Promise<string | null> {
  if (!isUuid(problemId)) return "not_found";
  const [row] = await db
    .select({ attached: count(problemAttachments.id) })
    .from(problems)
    .leftJoin(problemAttachments, eq(problemAttachments.problemId, problems.id))
    .where(and(eq(problems.id, problemId), eq(problems.authorId, userId)))
    .groupBy(problems.id);
  if (!row) return "not_found";
  if (row.attached >= ATTACHMENT_LIMITS.perProblem) return `A Problem can have at most ${ATTACHMENT_LIMITS.perProblem} attachments.`;
  return null;
}

/** An https link with an optional label; without one, the address itself (minus the scheme) is shown. */
export async function addLink(db: Db, userId: string, problemId: string, input: { url: string; label?: string | null }): Promise<AttachmentResult> {
  const url = typeof input.url === "string" ? input.url.trim() : "";
  if (!isHttpsUrl(url)) return { ok: false, error: "Links must start with https://." };
  const label = typeof input.label === "string" ? input.label.replace(/\s+/g, " ").trim() : "";
  if (label.length > ATTACHMENT_LIMITS.label.max) return { ok: false, error: `A label can be at most ${ATTACHMENT_LIMITS.label.max} characters.` };

  const refused = await authorMayAdd(db, userId, problemId);
  if (refused) return { ok: false, error: refused };
  const name = label || url.replace(/^https:\/\//, "").replace(/\/$/, "");
  const [row] = await db.insert(problemAttachments).values({ problemId, kind: "link", name, url }).returning();
  return { ok: true, attachment: toView(row) };
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Records an uploaded file whose bytes are already stored under `storageKey`. Check with checkFile before storing. */
export async function addFileAttachment(db: Db, userId: string, problemId: string, input: FileMeta & { storageKey: string }): Promise<AttachmentResult> {
  const checked = checkFile(input);
  if (!checked.ok) return { ok: false, error: checked.error };
  const refused = await authorMayAdd(db, userId, problemId);
  if (refused) return { ok: false, error: refused };
  const [row] = await db
    .insert(problemAttachments)
    .values({ problemId, kind: "file", ...checked.value, storageKey: input.storageKey })
    .returning();
  return { ok: true, attachment: toView(row) };
}

export type RemoveAttachmentResult = { ok: true; storageKey: string | null } | { ok: false; error: "not_found" };

/** Removes the record; the caller deletes the bytes at `storageKey` when there are any. */
export async function removeAttachment(db: Db, userId: string, attachmentId: string): Promise<RemoveAttachmentResult> {
  if (!isUuid(attachmentId)) return { ok: false, error: "not_found" };
  const [found] = await db
    .select({ id: problemAttachments.id, storageKey: problemAttachments.storageKey })
    .from(problemAttachments)
    .innerJoin(problems, eq(problems.id, problemAttachments.problemId))
    .where(and(eq(problemAttachments.id, attachmentId), eq(problems.authorId, userId)));
  if (!found) return { ok: false, error: "not_found" };
  await db.delete(problemAttachments).where(eq(problemAttachments.id, attachmentId));
  return { ok: true, storageKey: found.storageKey };
}
