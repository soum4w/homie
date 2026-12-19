import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLocation } from "@/lib/constants";
import {
  areUsersBlocked,
  cleanupExpiredMessages,
} from "@/lib/queries/user";
import { ChatRoom } from "@/components/chat/chat-room";
import type { SerializedMessage } from "@/actions/chat.actions";

export const instant = false;

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.onboardingCompleted) redirect("/onboarding");

  await cleanupExpiredMessages(conversationId);

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: {
      id: true,
      retentionMode: true,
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
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          conversationId: true,
          senderId: true,
          content: true,
          expiresAt: true,
          createdAt: true,
        },
      },
    },
  });

  if (
    !conversation ||
    (conversation.user1Id !== user.id && conversation.user2Id !== user.id)
  ) {
    notFound();
  }

  const partnerUser =
    conversation.user1Id === user.id ? conversation.user2 : conversation.user1;

  if (await areUsersBlocked(user.id, partnerUser.id)) {
    redirect("/chats");
  }

  const initialMessages: SerializedMessage[] = conversation.messages.map((m) => ({
    id: m.id,
    conversationId: m.conversationId,
    senderId: m.senderId,
    content: m.content,
    expiresAt: m.expiresAt.toISOString(),
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <ChatRoom
      conversationId={conversation.id}
      currentUserId={user.id}
      partner={{
        id: partnerUser.id,
        name: partnerUser.name ?? "Homie User",
        location: formatLocation({
          area: partnerUser.area,
          city: partnerUser.city,
          state: partnerUser.state,
        }),
        photoUrl: partnerUser.photos[0]?.url ?? null,
      }}
      initialRetentionMode={conversation.retentionMode}
      initialMessages={initialMessages}
    />
  );
}
