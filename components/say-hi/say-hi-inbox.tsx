"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { acceptSayHiAction, declineSayHiAction } from "@/actions/discovery.actions";
import { PersonCard, type PersonCardProfile } from "@/components/profile/person-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface IncomingSayHiItem {
  interactionId: string;
  isMutual: boolean;
  profile: PersonCardProfile;
}

export function SayHiInbox({
  initialItems,
}: {
  initialItems: IncomingSayHiItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function removeUser(userId: string) {
    setItems((prev) => prev.filter((item) => item.profile.id !== userId));
  }

  function handleAccept(fromUserId: string) {
    setError(null);
    setActiveId(fromUserId);
    startTransition(async () => {
      const res = await acceptSayHiAction(fromUserId);
      setActiveId(null);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.conversationId) {
        router.push(`/chats/${res.conversationId}`);
        router.refresh();
      }
    });
  }

  function handleDecline(fromUserId: string) {
    setError(null);
    setActiveId(fromUserId);
    startTransition(async () => {
      const res = await declineSayHiAction(fromUserId);
      setActiveId(null);
      if (res.error) {
        setError(res.error);
        return;
      }
      removeUser(fromUserId);
      router.refresh();
    });
  }

  if (items.length === 0) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardHeader>
          <CardTitle>No Say Hi requests yet</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          When someone ticks your profile in People, they&apos;ll appear here so you
          can invite them to chat or cross them.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {items.map((item) => (
        <PersonCard
          key={item.interactionId}
          profile={item.profile}
          matchBadge={item.isMutual ? "You both said Hi" : "Said Hi to you"}
          primaryLabel="Invite to Chat"
          secondaryLabel="Cross"
          onPrimary={() => handleAccept(item.profile.id)}
          onSecondary={() => handleDecline(item.profile.id)}
          onBlocked={() => {
            removeUser(item.profile.id);
            router.refresh();
          }}
          isPending={isPending && activeId === item.profile.id}
        />
      ))}
    </div>
  );
}
