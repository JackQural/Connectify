import { Suspense } from "react";
import { HubIcon } from "@/components/icons";
import { safeNextPath, testAuthEnabled } from "@/server/auth-config";
import { signInWith } from "./actions";

const ERRORS: Record<string, string> = {
  not_configured: "Sign-in isn't set up yet. Add the Supabase keys (see docs/setup.md).",
  sign_in_failed: "Sign-in didn't work. Please try again.",
  missing_code: "Sign-in didn't finish. Please try again.",
};

const oauthButton =
  "tactile-btn flex w-full items-center justify-center gap-2 rounded-md border border-hairline bg-surface-low px-4 py-2.5 text-xs font-semibold text-ink hover:border-hairline-strong hover:bg-surface-high cursor-pointer";

/** Reads ?error and ?next (request-time data, so it streams inside Suspense). */
async function SignInOptions({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const { error, next: rawNext } = await searchParams;
  const message = typeof error === "string" ? ERRORS[error] : undefined;
  const next = safeNextPath(typeof rawNext === "string" ? rawNext : null);

  return (
    <div className="space-y-5">
      {message && (
        <p role="alert" className="rounded-md border border-danger-border bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger-signal">
          {message}
        </p>
      )}
      <div className="space-y-2.5">
        <form action={signInWith.bind(null, "google", next)}>
          <button className={oauthButton}>Continue with Google</button>
        </form>
        <form action={signInWith.bind(null, "github", next)}>
          <button className={oauthButton}>Continue with GitHub</button>
        </form>
      </div>

      {testAuthEnabled() && (
        <form action="/auth/test-sign-in" method="post" className="space-y-2.5 border-t border-hairline-subtle pt-5">
          <input type="hidden" name="next" value={next} />
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted" htmlFor="test-name">
            Test sign-in (development only)
          </label>
          <input
            id="test-name"
            name="name"
            className="w-full rounded-md border border-hairline bg-surface-low px-3 py-2 text-sm text-ink focus:border-primary focus:bg-surface focus:outline-none"
            defaultValue="Test User"
          />
          <button className="tactile-btn w-full rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover cursor-pointer">
            Test sign-in
          </button>
        </form>
      )}
    </div>
  );
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <section className="mx-auto max-w-md py-8">
      <div className="editorial-card animate-atelier-in space-y-6 rounded-xl p-6 sm:p-8">
        <div className="space-y-2 text-center">
          <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-lg border border-primary-border bg-primary-soft text-primary">
            <HubIcon className="h-5 w-5" />
          </span>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-ink">Sign in to Connectify</h1>
          <p className="text-xs text-ink-muted">Join the collective to validate problems and collaborate in Clans.</p>
        </div>
        <Suspense fallback={<div className="shimmer-skeleton h-36 rounded-md" />}>
          <SignInOptions searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
