import { LandingNav } from "@/features/landing/landing-nav";
import { Preloader } from "@/features/landing/preloader";
import { SmoothScroll } from "@/features/landing/smooth-scroll";
import { TooltipProvider } from "@/ui/tooltip";

/** The public landing page: full-bleed, floating nav, smooth scrolling, no app sidebar. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <Preloader />
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <LandingNav />
      <main id="main">{children}</main>
    </TooltipProvider>
  );
}
