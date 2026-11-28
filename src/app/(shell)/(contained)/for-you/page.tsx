import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SparklesIcon } from "lucide-react";
import { pages } from "@/config/pages";
import { listForYou } from "@/core/follows";
import { FeedLayout, FeedSkeleton, FeedTabs } from "@/features/feed/feed";
import { Reveal } from "@/features/landing/reveal";
import { PageBody } from "@/features/page/page-body";
import { PageHero } from "@/features/page/page-hero";
import { ProblemCard } from "@/features/problems/problem-card";
import { getSignedInUser } from "@/server/auth";
import { signInUrl } from "@/server/auth-config";
import { getDb } from "@/server/db";
import { Button } from "@/ui/button";
import { EmptyState } from "@/ui/layout";

export const metadata: Metadata = { title: "For you", robots: { index: false } };

async function ForYouFeed() {
  const copy = pages.forYou;
  const user = await getSignedInUser();
  if (!user) {
    return (
      <EmptyState
        icon={<SparklesIcon />}
        title={copy.signedOut}
        action={
          <Button asChild variant="brand">
            <Link href={signInUrl("/for-you")}>{copy.signIn}</Link>
          </Button>
        }
      />
    );
  }
  const items = await listForYou(await getDb(), user.id);
  if (items.length === 0) return <EmptyState icon={<SparklesIcon />} title={copy.empty} />;
  return (
    <div className="grid gap-5">
      {items.map(({ problem, reasons }, i) => (
        <Reveal key={problem.id} delay={Math.min(i, 4) * 60} className="relative">
          {reasons[0] && (
            <span className="absolute -top-2.5 right-6 z-10 rounded-full bg-glow px-3 py-1 font-mono text-[10px] tracking-wider text-white uppercase">
              {copy.reasons[reasons[0]]}
            </span>
          )}
          <ProblemCard problem={problem} />
        </Reveal>
      ))}
    </div>
  );
}

export default function ForYouPage() {
  const copy = pages.forYou;
  return (
    <>
      <PageHero tone="night" eyebrow={copy.eyebrow} headline={copy.headline} description={copy.description} sticker={{ kind: "sparkle" }}>
        <FeedTabs current="for-you" tone="dark" />
      </PageHero>
      <PageBody>
        <FeedLayout>
          <Suspense fallback={<FeedSkeleton />}>
            <ForYouFeed />
          </Suspense>
        </FeedLayout>
      </PageBody>
    </>
  );
}
