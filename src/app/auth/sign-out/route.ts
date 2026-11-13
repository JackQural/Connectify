import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/server/auth";
import { siteOrigin, supabaseConfigured, TEST_AUTH_COOKIE } from "@/server/auth-config";

export async function POST(request: NextRequest) {
  if (supabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const response = NextResponse.redirect(new URL("/", siteOrigin(request.nextUrl.origin)), 303);
  response.cookies.delete(TEST_AUTH_COOKIE);
  return response;
}
