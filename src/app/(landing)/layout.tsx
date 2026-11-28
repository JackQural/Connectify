import { Preloader } from "@/features/landing/preloader";
import { SmoothScroll } from "@/features/landing/smooth-scroll";
import { SiteFooter, SiteNav, SkipLink } from "@/features/shell/app-shell";
import { TooltipProvider } from "@/ui/tooltip";

/** The public landing page: full-bleed, floating nav, smooth scrolling and the first-visit intro. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <Preloader />
      <SkipLink />
      <SmoothScroll />
      <SiteNav />
      <main id="main">{children}</main>
      <SiteFooter />
    </TooltipProvider>
  );
}
