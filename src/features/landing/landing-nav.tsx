import { Suspense } from "react";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { ThemeToggle } from "@/features/shell/theme-toggle";
import { UserMenu, UserMenuFallback } from "@/features/shell/user-menu";
import { Wordmark } from "@/features/shell/wordmark";
import { landing } from "@/config/landing";
import { Button } from "@/ui/button";


/** Floating pill navigation for the landing page (the app pages use the sidebar shell instead). */
export function LandingNav() {
  return (
    <header className="fixed inset-x-3 top-3 z-50 sm:inset-x-5 sm:top-5">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-full border border-black/5 bg-background/92 pr-2 pl-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl dark:border-white/10"
      >
        <Link href="/" className="mr-auto">
          <Wordmark />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {landing.nav.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-1.5 md:ml-2">
          <ThemeToggle />
          <Suspense fallback={<UserMenuFallback />}>
            <UserMenu />
          </Suspense>
          <Button asChild size="sm" className="hidden h-10 px-4 sm:inline-flex">
            <Link href="/problems/new">
              <PlusIcon /> Post a problem
            </Link>
          </Button>
          <Button asChild size="icon" className="sm:hidden" aria-label="Post a problem">
            <Link href="/problems/new">
              <PlusIcon />
            </Link>
          </Button>
        </div>
      </nav>
    </header>
  );
}
