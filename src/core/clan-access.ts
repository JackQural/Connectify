import { eq } from "drizzle-orm";
import { schema, type Db } from "./db";
import { isUuid } from "./problems";

export type OwnerCheck = { ok: true; ownerId: string } | { ok: false; reason: "not_found" | "not_owner" };

/** Who may act as a Clan's Owner: exactly the person clans.owner_id names. Shared by Clan and Room actions. */
export async function ownerCheck(db: Db, callerId: string, clanId: string): Promise<OwnerCheck> {
  if (!isUuid(clanId)) return { ok: false, reason: "not_found" };
  const [clan] = await db.select({ ownerId: schema.clans.ownerId }).from(schema.clans).where(eq(schema.clans.id, clanId));
  if (!clan) return { ok: false, reason: "not_found" };
  return clan.ownerId === callerId ? { ok: true, ownerId: clan.ownerId } : { ok: false, reason: "not_owner" };
}
