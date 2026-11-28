"use server";

import { refresh } from "next/cache";
import { changeSetting, setVerified } from "@/core/admin";
import { requireAdmin } from "@/server/auth";
import { getDb } from "@/server/db";

export async function setVerifiedAction(userId: string, verified: boolean): Promise<void> {
  const admin = await requireAdmin("/admin");
  await setVerified(await getDb(), admin.id, userId, verified);
  refresh();
}

export type SettingFormState = { error: string | null; saved: boolean; value: string; attempt: number };

/** Saves one setting from its own small form. */
export async function changeSettingAction(key: string, prev: SettingFormState, formData: FormData): Promise<SettingFormState> {
  const admin = await requireAdmin("/admin/settings");
  const raw = String(formData.get("value") ?? "").trim();
  const result = await changeSetting(await getDb(), admin.id, key, raw === "" ? NaN : Number(raw));
  if (!result.ok) return { error: "error" in result ? result.error : "Not allowed.", saved: false, value: raw, attempt: prev.attempt + 1 };
  refresh();
  return { error: null, saved: true, value: raw, attempt: prev.attempt + 1 };
}
