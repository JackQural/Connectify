/**
 * Auth settings shared by the proxy and server code. No Next.js request APIs here,
 * so the proxy can import it too.
 */

export const TEST_AUTH_COOKIE = "cx_test_auth";

/** Every test-only identity starts with this, so it can never match a real Supabase user id. */
export const TEST_AUTH_PREFIX = "test|";

const PROTECTED_PATHS = ["/profile"];

/**
 * Test-only sign-in for browser tests. Never available in production builds,
 * and only when E2E_TEST_AUTH=1 is set explicitly.
 */
export function testAuthEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.E2E_TEST_AUTH === "1";
}

/** The test identity in a cookie value, or null if it isn't a valid test identity. */
export function testAuthIdFromCookie(value: string | undefined): string | null {
  if (!testAuthEnabled() || !value || !value.startsWith(TEST_AUTH_PREFIX)) return null;
  return value;
}

export function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Public address of the site; falls back to the request's own origin. */
export function siteOrigin(requestOrigin: string): string {
  return process.env.NEXT_PUBLIC_SITE_URL || requestOrigin;
}
