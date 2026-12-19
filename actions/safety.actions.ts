"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { reportSchema, targetUserSchema } from "@/lib/validations/safety.schema";

export async function reportUserAction(input: {
  reportedId: string;
  reason: string;
  details?: string;
}): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please select a valid reason for the report." };
  }

  const { reportedId, reason, details } = parsed.data;
  if (reportedId === user.id) {
    return { error: "You cannot report yourself." };
  }

  const target = await prisma.user.findUnique({
    where: { id: reportedId },
    select: { id: true },
  });
  if (!target) return { error: "User not found." };

  await prisma.report.create({
    data: {
      reporterId: user.id,
      reportedId,
      reason,
      details: details && details.length > 0 ? details : null,
    },
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function blockUserAction(
  targetUserId: string
): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = targetUserSchema.safeParse({ targetUserId });
  if (!parsed.success) return { error: "Invalid user." };

  if (targetUserId === user.id) {
    return { error: "You cannot block yourself." };
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true },
  });
  if (!target) return { error: "User not found." };

  await prisma.$transaction([
    prisma.block.upsert({
      where: {
        blockerId_blockedId: {
          blockerId: user.id,
          blockedId: targetUserId,
        },
      },
      update: {},
      create: {
        blockerId: user.id,
        blockedId: targetUserId,
      },
    }),
    prisma.interaction.deleteMany({
      where: {
        type: "SAY_HI",
        OR: [
          { fromUserId: user.id, toUserId: targetUserId },
          { fromUserId: targetUserId, toUserId: user.id },
        ],
      },
    }),
  ]);

  revalidatePath("/people");
  revalidatePath("/say-hi");
  revalidatePath("/chats");
  return { success: true };
}
