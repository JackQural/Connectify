"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { MenuIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { cn } from "@/ui/cn";
import { Dialog, SheetContent } from "@/ui/dialog";
import { isActive, PRIMARY_NAV, SECONDARY_NAV, type NavItem } from "./site";
import { Wordmark } from "./wordmark";

/**
 * The sidebar links. The current URL is only known at request time, so the highlighted state
 * streams in inside <Suspense>; until then the same links render without a highlight.
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavLinks pathname={null} onNavigate={onNavigate} />}>
      <ActiveNavLinks onNavigate={onNavigate} />
    </Suspense>
  );
}

function ActiveNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return <NavLinks pathname={usePathname()} onNavigate={onNavigate} />;
}

function NavLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-3">
      <NavGroup items={PRIMARY_NAV} pathname={pathname} onNavigate={onNavigate} />
      <NavGroup label="Learn" items={SECONDARY_NAV} pathname={pathname} onNavigate={onNavigate} />
    </nav>
  );
}

function NavGroup({
  label,
  items,
  pathname,
  onNavigate,
}: {
  label?: string;
  items: NavItem[];
  pathname: string | null;
  onNavigate?: () => void;
}) {
  return (
    <div className="grid gap-0.5">
      {label && <p className="px-2.5 pb-1.5 text-xs font-medium text-muted-foreground">{label}</p>}
      {items.map((item) => {
        const active = pathname !== null && isActive(item, pathname);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
              active
                ? "bg-accent font-medium text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

/** Phone/tablet: a menu button that opens the sidebar as a sheet. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation">
          <MenuIcon />
        </Button>
      </DialogPrimitive.Trigger>
      <SheetContent aria-describedby={undefined}>
        <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
        <div className="flex h-14 shrink-0 items-center px-4">
          <Link href="/" onClick={() => setOpen(false)}>
            <Wordmark />
          </Link>
        </div>
        <SidebarNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Dialog>
  );
}
