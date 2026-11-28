"use client";

import { useEffect } from "react";
import { TriangleAlertIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { EmptyState } from "@/ui/layout";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <EmptyState
        icon={<TriangleAlertIcon />}
        title="Something went wrong"
        description="We couldn't load this page. Please try again."
        action={<Button onClick={() => retry()}>Try again</Button>}
      />
    </div>
  );
}
