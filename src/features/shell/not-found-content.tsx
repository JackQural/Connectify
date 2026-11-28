import Link from "next/link";
import { CompassIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { EmptyState } from "@/ui/layout";

export function NotFoundContent() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <EmptyState
        icon={<CompassIcon />}
        title="This page could not be found."
        description="It may have been removed, or you may not have access to it."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back to Discover</Link>
          </Button>
        }
      />
    </div>
  );
}
