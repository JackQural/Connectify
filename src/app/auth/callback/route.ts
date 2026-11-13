import { NextResponse, type NextRequest } from "next/server";
import { identityFromAuthUser } from "@/core/identity";
import { ensureUser } from "@/core/users";
import { createSupabaseServerClient } from "@/server/auth";
import { safeNextPath, siteOrigin, supabaseConfigured } from "@/server/auth-config";
import { getDb } from "@/server/db";

/** Google/GitHub send the user back here with a one-time code. */
export async function GET(request: NextRequest) {
  const origin = siteOrigin(request.nextUrl.origin);
  const fail = (reason: string) => NextResponse.redirect(new URL(`/sign-in?error=${reason}`, origin));

  if (!supabaseConfigured()) return fail("not_configured");
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return fail("missing_code");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return fail("sign_in_failed");

  try {
    await ensureUser(await getDb(), identityFromAuthUser(data.user));
  } catch (err) {
    console.error("Saving the user after sign-in failed", err);
    await supabase.auth.signOut(); // don't leave a session with no Connectify user behind it
    return fail("sign_in_failed");
  }
  return NextResponse.redirect(new URL(safeNextPath(request.nextUrl.searchParams.get("next")), origin));
}
