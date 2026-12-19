import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLocation, getInitials } from "@/lib/constants";
import {
  cleanupExpiredMessages,
  getBlockedUserIds,
} from "@/lib/queries/user";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

export default async function ChatsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.onboardingCompleted) redirect("/onboarding");

  await cleanupExpiredMessages();

  const [blockedIds, conversations] = await Promise.all([
    getBlockedUserIds(user.id),
    prisma.conversation.findMany({
      where: {
        OR: [{ user1Id: user.id }, { user2Id: user.id }],
      },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        retentionMode: true,
        updatedAt: true,
        user1Id: true,
        user2Id: true,
        user1: {
          select: {
            id: true,
            name: true,
            area: true,
            city: true,
            state: true,
            photos: {
              orderBy: { order: "asc" },
              take: 1,
              select: { url: true },
            },
          },
        },
        user2: {
          select: {
            id: true,
            name: true,
            area: true,
            city: true,
            state: true,
            photos: {
              orderBy: { order: "asc" },
              take: 1,
              select: { url: true },
            },
          },
        },
        messages: {
          where: { expiresAt: { gt: new Date() } },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { content: true, createdAt: true, senderId: true },
        },
      },
    }),
  ]);

  const activeConversations = conversations.filter((c) => {
    const partner = c.user1Id === user.id ? c.user2 : c.user1;
    return !blockedIds.has(partner.id);
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Chats</h1>
        <p className="text-sm text-muted-foreground">
          Text-only conversations with your accepted roommate matches.
        </p>
      </div>

      {activeConversations.length === 0 ? (
        <Card className="mx-auto max-w-lg text-center">
          <CardHeader>
            <CardTitle>No chats yet</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Accept someone from your{" "}
            <Link href="/say-hi" className="font-medium underline">
              Say Hi
            </Link>{" "}
            tab, or say hi to people in{" "}
            <Link href="/people" className="font-medium underline">
              People
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {activeConversations.map((conv) => {
            const partner = conv.user1Id === user.id ? conv.user2 : conv.user1;
            const lastMsg = conv.messages[0];
            const partnerName = partner.name ?? "Homie User";
            const location = formatLocation({
              area: partner.area,
              city: partner.city,
              state: partner.state,
            });

            return (
              <Link key={conv.id} href={`/chats/${conv.id}`} className="block">
                <Card
                  size="sm"
                  className="flex-row items-center gap-4 px-4 transition-colors hover:bg-accent/50"
                >
                  <Avatar
                    src={partner.photos[0]?.url}
                    alt={partnerName}
                    fallback={getInitials(partnerName)}
                    size="lg"
                  />

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold">{partnerName}</p>
                      <Badge variant="outline" className="text-[10px]">
                        {conv.retentionMode === "DAYS_7" ? "7d" : "1d"}
                      </Badge>
                    </div>
                    {location && (
                      <p className="truncate text-xs text-muted-foreground">
                        {location}
                      </p>
                    )}
                    <p className="truncate text-sm text-muted-foreground">
                      {lastMsg
                        ? `${lastMsg.senderId === user.id ? "You: " : ""}${lastMsg.content}`
                        : "Start chatting..."}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
