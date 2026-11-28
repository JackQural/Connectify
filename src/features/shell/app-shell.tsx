import { Suspense } from "react";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { TooltipProvider } from "@/ui/tooltip";
import { CommandPalette } from "./command-palette";
import { MobileNav, SidebarNav } from "./nav";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu, UserMenuFallback } from "./user-menu";
import { Wordmark } from "./wordmark";

/** Sidebar + top bar around every page in the (shell) route group. Static, so pages can prerender. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-14 shrink-0 items-center px-4">
          <Link href="/">
            <Wordmark />
          </Link>
        </div>
        <SidebarNav />
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-lg sm:px-6">
          <MobileNav />
          <Link href="/" className="lg:hidden">
            <Wordmark />
          </Link>

          <div className="hidden flex-1 sm:block">
            <CommandPalette />
          </div>
          <div className="flex-1 sm:hidden" />

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/problems/new">
                <PlusIcon /> Post a problem
              </Link>
            </Button>
            <Button asChild size="icon-sm" className="sm:hidden" aria-label="Post a problem">
              <Link href="/problems/new">
                <PlusIcon />
              </Link>
            </Button>
            <div className="ml-1.5 flex items-center">
              <Suspense fallback={<UserMenuFallback />}>
                <UserMenu />
              </Suspense>
            </div>
          </div>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
    </TooltipProvider>
  );
}
