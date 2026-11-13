import type { SignInIdentity } from "./users";

/** The parts of a Supabase Auth user we read. Google and GitHub fill different metadata keys. */
export type AuthUserLike = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

function firstText(...values: unknown[]): string | null {
  for (const v of values) {
    if (typeof v === "string" && v.trim() !== "") return v.trim();
  }
  return null;
}

export function identityFromAuthUser(user: AuthUserLike): SignInIdentity {
  const meta = user.user_metadata ?? {};
  const email = user.email ?? null;
  const name =
    firstText(meta.full_name, meta.name, meta.user_name, meta.preferred_username, email?.split("@")[0]) ??
    "New member";
  return {
    authId: user.id,
    name,
    email,
    avatarUrl: firstText(meta.avatar_url, meta.picture),
  };
}
