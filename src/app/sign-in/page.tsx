import { Suspense } from "react";
import { testAuthEnabled } from "@/server/auth-config";
import { signInWith } from "./actions";

const ERRORS: Record<string, string> = {
  not_configured: "Sign-in isn't set up yet. Add the Supabase keys (see docs/setup.md).",
  sign_in_failed: "Sign-in didn't work. Please try again.",
  missing_code: "Sign-in didn't finish. Please try again.",
};

async function ErrorMessage({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? ERRORS[error] : undefined;
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
      {message}
    </p>
  );
}

const button =
  "w-full rounded-full border border-black/15 px-6 py-3 font-medium hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10";

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <section className="mx-auto max-w-sm space-y-6 py-8">
      <h1 className="text-2xl font-bold">Sign in to Connectify</h1>
      <Suspense fallback={null}>
        <ErrorMessage searchParams={searchParams} />
      </Suspense>
      <div className="space-y-3">
        <form action={signInWith.bind(null, "google")}>
          <button className={button}>Continue with Google</button>
        </form>
        <form action={signInWith.bind(null, "github")}>
          <button className={button}>Continue with GitHub</button>
        </form>
      </div>

      {testAuthEnabled() && (
        <form action="/auth/test-sign-in" method="post" className="space-y-2 border-t pt-6">
          <label className="block text-sm font-medium" htmlFor="test-name">
            Test sign-in (development only)
          </label>
          <input id="test-name" name="name" className="w-full rounded border px-3 py-2" defaultValue="Test User" />
          <button className={button}>Test sign-in</button>
        </form>
      )}
    </section>
  );
}
