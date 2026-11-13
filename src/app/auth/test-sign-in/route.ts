import { NextResponse, type NextRequest } from "next/server";
import { ensureUser } from "@/core/users";
import { safeNextPath, TEST_AUTH_COOKIE, TEST_AUTH_PREFIX, testAuthEnabled } from "@/server/auth-config";
import { getDb } from "@/server/db";

/** Browser-test sign-in. Returns 404 unless test auth is explicitly enabled outside production. */
export async function POST(request: NextRequest) {
  if (!testAuthEnabled()) return new NextResponse(null, { status: 404 });

  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim() || "Test User";
  const authId = `${TEST_AUTH_PREFIX}${name}`; // one test account per exact name
  await ensureUser(await getDb(), { authId, name, email: null, avatarUrl: null });

  const response = NextResponse.redirect(new URL(safeNextPath(String(form.get("next") ?? "")), request.nextUrl.origin), 303);
  response.cookies.set(TEST_AUTH_COOKIE, authId, { httpOnly: true, sameSite: "lax", path: "/" });
  return response;
}
