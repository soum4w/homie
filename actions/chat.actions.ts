"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { publishChatEvent } from "@/lib/ably";
import {
  areUsersBlocked,
  computeMessageExpiry,
} from "@/lib/queries/user";
import {
  sendMessageSchema,
  updateRetentionSchema,
} from "@/lib/validations/safety.schema";
import type { RetentionMode } from "@/generated/prisma/enums";

export interface SerializedMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  expiresAt: string;
  createdAt: string;
}

export async function sendMessageAction(input: {
  conversationId: string;
  content: string;
}): Promise<{ error?: string; message?: SerializedMessage }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = sendMessageSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please enter a valid text message (max 2000 characters)." };
  }

  const { conversationId, content } = parsed.data;

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: {
      id: true,
      user1Id: true,
      user2Id: true,
      retentionMode: true,
    },
  });

  if (
    !conversation ||
    (conversation.user1Id !== user.id && conversation.user2Id !== user.id)
  ) {
    return { error: "Conversation not found." };
  }

  const partnerId =
    conversation.user1Id === user.id ? conversation.user2Id : conversation.user1Id;

  if (await areUsersBlocked(user.id, partnerId)) {
    return { error: "You cannot send messages in this conversation." };
  }

  const now = new Date();
  const expiresAt = computeMessageExpiry(conversation.retentionMode, now);

  const [created] = await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId,
        senderId: user.id,
        content,
        expiresAt,
      },
      select: {
        id: true,
        conversationId: true,
        senderId: true,
        content: true,
        expiresAt: true,
        createdAt: true,
      },
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: now },
      select: { id: true },
    }),
  ]);

  const serialized: SerializedMessage = {
    id: created.id,
    conversationId: created.conversationId,
    senderId: created.senderId,
    content: created.content,
    expiresAt: created.expiresAt.toISOString(),
    createdAt: created.createdAt.toISOString(),
  };

  try {
    await publishChatEvent(conversationId, "message", serialized);
  } catch (err) {
    console.error("Failed to publish Ably message event:", err);
  }

  revalidatePath("/chats");
  return { message: serialized };
}

export async function updateRetentionModeAction(input: {
  conversationId: string;
  retentionMode: RetentionMode;
}): Promise<{ error?: string; retentionMode?: RetentionMode }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = updateRetentionSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid retention option." };

  const { conversationId, retentionMode } = parsed.data;

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, user1Id: true, user2Id: true },
  });

  if (
    !conversation ||
    (conversation.user1Id !== user.id && conversation.user2Id !== user.id)
  ) {
    return { error: "Conversation not found." };
  }

  const partnerId =
    conversation.user1Id === user.id ? conversation.user2Id : conversation.user1Id;

  if (await areUsersBlocked(user.id, partnerId)) {
    return { error: "You cannot update this conversation." };
  }

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { retentionMode },
    select: { id: true },
  });

  try {
    await publishChatEvent(conversationId, "retention-updated", {
      conversationId,
      retentionMode,
      updatedBy: user.name ?? "Your roommate match",
    });
  } catch (err) {
    console.error("Failed to publish Ably retention event:", err);
  }

  revalidatePath("/chats");
  revalidatePath(`/chats/${conversationId}`);
  return { retentionMode };
}
