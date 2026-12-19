"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  adminBanSchema,
  reportStatusSchema,
} from "@/lib/validations/safety.schema";
import type { ReportStatus } from "@/generated/prisma/enums";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return null;
  }
  return user;
}

export async function updateReportStatusAction(input: {
  reportId: string;
  status: ReportStatus;
}): Promise<{ error?: string; success?: boolean }> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized" };

  const parsed = reportStatusSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid request." };

  await prisma.report.update({
    where: { id: parsed.data.reportId },
    data: { status: parsed.data.status },
    select: { id: true },
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function moderateUserAction(input: {
  userId: string;
  action: "BAN_1D" | "BAN_7D" | "BAN_30D" | "BAN_CUSTOM" | "BAN_PERM" | "UNBAN";
  customUntil?: string;
}): Promise<{
  error?: string;
  isBanned?: boolean;
  bannedUntil?: string | null;
  isTempBanned?: boolean;
}> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized" };

  const parsed = adminBanSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid moderation action." };

  const { userId, action, customUntil } = parsed.data;
  if (userId === admin.id) {
    return { error: "You cannot moderate your own admin account." };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!target) return { error: "User not found." };
  if (target.role === "ADMIN") {
    return { error: "You cannot ban another admin account." };
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  let isBanned = false;
  let bannedUntil: Date | null = null;

  switch (action) {
    case "BAN_1D":
      bannedUntil = new Date(now + dayMs);
      break;
    case "BAN_7D":
      bannedUntil = new Date(now + 7 * dayMs);
      break;
    case "BAN_30D":
      bannedUntil = new Date(now + 30 * dayMs);
      break;
    case "BAN_CUSTOM": {
      if (!customUntil) {
        return { error: "Please pick a suspension end date." };
      }
      const parsedDate = new Date(customUntil);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= now) {
        return { error: "Suspension end date must be in the future." };
      }
      bannedUntil = parsedDate;
      break;
    }
    case "BAN_PERM":
      isBanned = true;
      bannedUntil = null;
      break;
    case "UNBAN":
      isBanned = false;
      bannedUntil = null;
      break;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isBanned, bannedUntil },
    select: { isBanned: true, bannedUntil: true },
  });

  revalidatePath("/admin");
  revalidatePath("/people");
  revalidatePath("/say-hi");

  return {
    isBanned: updated.isBanned,
    bannedUntil: updated.bannedUntil ? updated.bannedUntil.toISOString() : null,
    isTempBanned:
      updated.bannedUntil !== null && updated.bannedUntil.getTime() > Date.now(),
  };
}
