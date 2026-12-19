import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getActiveConversationPartnerIds,
  getBlockedUserIds,
} from "@/lib/queries/user";
import { SayHiInbox, type IncomingSayHiItem } from "@/components/say-hi/say-hi-inbox";

export const instant = false;

export default async function SayHiPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.onboardingCompleted) redirect("/onboarding");

  const [blockedIds, partnerIds, mySentHi] = await Promise.all([
    getBlockedUserIds(user.id),
    getActiveConversationPartnerIds(user.id),
    prisma.interaction.findMany({
      where: { fromUserId: user.id, type: "SAY_HI" },
      select: { toUserId: true },
    }),
  ]);

  const sentHiSet = new Set(mySentHi.map((i) => i.toUserId));
  const excludedIds = Array.from(new Set([user.id, ...blockedIds, ...partnerIds]));
  const now = new Date();

  const incoming = await prisma.interaction.findMany({
    where: {
      toUserId: user.id,
      type: "SAY_HI",
      fromUserId: { notIn: excludedIds },
      fromUser: {
        isBanned: false,
        onboardingCompleted: true,
        OR: [{ bannedUntil: null }, { bannedUntil: { lte: now } }],
      },
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      fromUser: {
        select: {
          id: true,
          name: true,
          gender: true,
          city: true,
          area: true,
          state: true,
          religion: true,
          sleepTime: true,
          wakeUpTime: true,
          diet: true,
          drinking: true,
          smoking: true,
          livingStatus: true,
          anything_else: true,
          profession: true,
          politics: true,
          interests: true,
          causes: true,
          languages: true,
          photos: {
            orderBy: { order: "asc" },
            select: { id: true, url: true },
          },
        },
      },
    },
  });

  const items: IncomingSayHiItem[] = incoming.map((row) => ({
    interactionId: row.id,
    isMutual: sentHiSet.has(row.fromUser.id),
    profile: row.fromUser,
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Say Hi</h1>
        <p className="text-sm text-muted-foreground">
          People who showed interest in you. Invite them to chat or cross them.
        </p>
      </div>

      <SayHiInbox initialItems={items} />
    </div>
  );
}
