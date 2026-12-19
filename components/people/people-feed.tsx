"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { sayHiAction, skipUserAction } from "@/actions/discovery.actions";
import { PersonCard, type PersonCardProfile } from "@/components/profile/person-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface DiscoveryCandidate extends PersonCardProfile {
  matchLabel?: string;
}

export function PeopleFeed({
  initialCandidates,
}: {
  initialCandidates: DiscoveryCandidate[];
}) {
  const router = useRouter();
  const [candidates, setCandidates] = useState(initialCandidates);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const current = candidates[0];

  function removeCurrent() {
    setCandidates((prev) => prev.slice(1));
  }

  function handleSayHi() {
    if (!current) return;
    setError(null);
    startTransition(async () => {
      const res = await sayHiAction(current.id);
      if (res.error) {
        setError(res.error);
        return;
      }
      removeCurrent();
      router.refresh();
    });
  }

  function handleSkip() {
    if (!current) return;
    setError(null);
    startTransition(async () => {
      const res = await skipUserAction(current.id);
      if (res.error) {
        setError(res.error);
        return;
      }
      removeCurrent();
      router.refresh();
    });
  }

  if (!current) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardHeader>
          <CardTitle>You&apos;re all caught up!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>No more roommates match your feed right now.</p>
          <p>Check back later, or check your Say Hi tab to see who reached out.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Showing 1 of {candidates.length}</span>
        <span>Skipped profiles reappear after 30 days</span>
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <PersonCard
        key={current.id}
        profile={current}
        matchBadge={current.matchLabel}
        primaryLabel="Say Hi"
        secondaryLabel="Skip"
        onPrimary={handleSayHi}
        onSecondary={handleSkip}
        onBlocked={() => {
          removeCurrent();
          router.refresh();
        }}
        isPending={isPending}
      />
    </div>
  );
}
