import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "./testing/test-db";
import type { Db } from "./db";
import { ensureUser, type User } from "./users";
import { approveJoin, createClan, requestToJoin } from "./clans";
import { listRooms } from "./rooms";
import { addFile, checkFile, getFile, listFiles, removeFile } from "./files";

let db: Db;
let close: () => Promise<void>;
let owner: User;
let member: User;
let outsider: User;
let roomId: string;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
  owner = await ensureUser(db, { authId: "test|priya", name: "Priya" });
  member = await ensureUser(db, { authId: "test|arun", name: "Arun" });
  outsider = await ensureUser(db, { authId: "test|meena", name: "Meena" });
  const created = await createClan(db, owner.id, { name: "Bus Fixers" });
  if (!created.ok) throw new Error("setup failed");
  await requestToJoin(db, member.id, created.clan.id);
  await approveJoin(db, owner.id, created.clan.id, member.id);
  roomId = (await listRooms(db, owner.id, created.clan.id))![0].id;
});
afterEach(async () => {
  await close();
});

const pdf = { name: "survey.pdf", contentType: "application/pdf", size: 120_000 };

describe("Room files", () => {
  it("lets a member record an upload, and members list and fetch it", async () => {
    const added = await addFile(db, member.id, roomId, { ...pdf, storageKey: "rooms/r1/abc.pdf" });
    if (!added.ok) throw new Error("expected success");
    expect(added.file).toMatchObject({ name: "survey.pdf", contentType: "application/pdf", size: 120_000, uploader: { name: "Arun" } });

    expect((await listFiles(db, owner.id, roomId))?.map((f) => f.name)).toEqual(["survey.pdf"]);
    expect(await getFile(db, owner.id, added.file.id)).toMatchObject({ storageKey: "rooms/r1/abc.pdf", name: "survey.pdf" });
  });

  it("refuses files that are too big, of an unsupported type, or without a name", async () => {
    expect(checkFile({ ...pdf, size: 10 * 1024 * 1024 + 1 })).toEqual({ ok: false, code: "size", error: "Files can be at most 10 MB." });
    expect(checkFile({ name: "virus.exe", contentType: "application/x-msdownload", size: 10 })).toEqual({
      ok: false,
      code: "type",
      error: "Only images, PDFs, text, CSV and Office documents can be shared.",
    });
    expect(checkFile({ ...pdf, size: 0 })).toEqual({ ok: false, code: "empty", error: "The file is empty." });
    expect(checkFile({ ...pdf, name: "   " })).toEqual({ ok: false, code: "name", error: "The file needs a name." });
    expect(await addFile(db, member.id, roomId, { ...pdf, size: 0, storageKey: "k" })).toEqual({ ok: false, error: "The file is empty." });
  });

  it("is closed to non-members", async () => {
    const added = await addFile(db, member.id, roomId, { ...pdf, storageKey: "k1" });
    if (!added.ok) throw new Error("expected success");
    expect(await addFile(db, outsider.id, roomId, { ...pdf, storageKey: "k2" })).toEqual({ ok: false, error: "not_found" });
    expect(await listFiles(db, outsider.id, roomId)).toBeNull();
    expect(await getFile(db, outsider.id, added.file.id)).toBeNull();
    expect(await removeFile(db, outsider.id, added.file.id)).toEqual({ ok: false, error: "not_found" });
  });

  it("can be removed by the uploader or the Clan Owner, and returns the storage key to delete", async () => {
    const mine = await addFile(db, member.id, roomId, { ...pdf, storageKey: "k1" });
    const owners = await addFile(db, owner.id, roomId, { ...pdf, name: "notes.txt", contentType: "text/plain", storageKey: "k2" });
    if (!mine.ok || !owners.ok) throw new Error("expected success");

    expect(await removeFile(db, member.id, owners.file.id)).toEqual({ ok: false, error: "not_allowed" }); // not mine, not Owner
    expect(await removeFile(db, member.id, mine.file.id)).toEqual({ ok: true, storageKey: "k1" });
    expect(await removeFile(db, owner.id, owners.file.id)).toEqual({ ok: true, storageKey: "k2" });
    expect(await listFiles(db, owner.id, roomId)).toEqual([]);
  });
});
