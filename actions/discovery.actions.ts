"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { targetUserSchema } from "@/lib/validations/safety.schema";
import { areUsersBlocked, canonicalConversationPair } from "@/lib/queries/user";

export async function sayHiAction(
  targetUserId: string
): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = targetUserSchema.safeParse({ targetUserId });
  if (!parsed.success) return { error: "Invalid user." };

  if (targetUserId === user.id) {
    return { error: "You cannot say hi to yourself." };
  }

  if (await areUsersBlocked(user.id, targetUserId)) {
    return { error: "Unable to interact with this user." };
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, onboardingCompleted: true, isBanned: true, bannedUntil: true },
  });

  if (
    !target ||
    !target.onboardingCompleted ||
    target.isBanned ||
    (target.bannedUntil && target.bannedUntil.getTime() > Date.now())
  ) {
    return { error: "This user is no longer available." };
  }

  await prisma.interaction.upsert({
    where: {
      fromUserId_toUserId: {
        fromUserId: user.id,
        toUserId: targetUserId,
      },
    },
    update: { type: "SAY_HI" },
    create: {
      fromUserId: user.id,
      toUserId: targetUserId,
      type: "SAY_HI",
    },
  });

  revalidatePath("/people");
  revalidatePath("/say-hi");
  return { success: true };
}

export async function skipUserAction(
  targetUserId: string
): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = targetUserSchema.safeParse({ targetUserId });
  if (!parsed.success) return { error: "Invalid user." };

  if (targetUserId === user.id) {
    return { error: "Invalid action." };
  }

  await prisma.interaction.upsert({
    where: {
      fromUserId_toUserId: {
        fromUserId: user.id,
        toUserId: targetUserId,
      },
    },
    update: { type: "SKIP" },
    create: {
      fromUserId: user.id,
      toUserId: targetUserId,
      type: "SKIP",
    },
  });

  revalidatePath("/people");
  return { success: true };
}

export async function acceptSayHiAction(
  fromUserId: string
): Promise<{ error?: string; conversationId?: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = targetUserSchema.safeParse({ targetUserId: fromUserId });
  if (!parsed.success) return { error: "Invalid user." };

  if (fromUserId === user.id) return { error: "Invalid user." };

  if (await areUsersBlocked(user.id, fromUserId)) {
    return { error: "Unable to start chat with this user." };
  }

  const incoming = await prisma.interaction.findUnique({
    where: {
      fromUserId_toUserId: {
        fromUserId,
        toUserId: user.id,
      },
    },
    select: { id: true, type: true },
  });

  if (!incoming || incoming.type !== "SAY_HI") {
    return { error: "This Say Hi request is no longer available." };
  }

  const pair = canonicalConversationPair(user.id, fromUserId);

  const conversation = await prisma.$transaction(async (tx) => {
    const conv = await tx.conversation.upsert({
      where: {
        user1Id_user2Id: pair,
      },
      update: {},
      create: pair,
      select: { id: true },
    });

    await tx.interaction.deleteMany({
      where: {
        type: "SAY_HI",
        OR: [
          { fromUserId, toUserId: user.id },
          { fromUserId: user.id, toUserId: fromUserId },
        ],
      },
    });

    return conv;
  });

  revalidatePath("/say-hi");
  revalidatePath("/chats");
  revalidatePath("/people");
  return { conversationId: conversation.id };
}

export async function declineSayHiAction(
  fromUserId: string
): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = targetUserSchema.safeParse({ targetUserId: fromUserId });
  if (!parsed.success) return { error: "Invalid user." };

  await prisma.$transaction([
    prisma.interaction.deleteMany({
      where: {
        fromUserId,
        toUserId: user.id,
        type: "SAY_HI",
      },
    }),
    prisma.interaction.upsert({
      where: {
        fromUserId_toUserId: {
          fromUserId: user.id,
          toUserId: fromUserId,
        },
      },
      update: { type: "SKIP" },
      create: {
        fromUserId: user.id,
        toUserId: fromUserId,
        type: "SKIP",
      },
    }),
  ]);

  revalidatePath("/say-hi");
  revalidatePath("/people");
  return { success: true };
}
