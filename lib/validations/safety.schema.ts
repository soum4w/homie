import { z } from "zod";
import { ReportStatus, RetentionMode } from "@/generated/prisma/client";

export const targetUserSchema = z.object({
  targetUserId: z.string().trim().min(1),
});

export const reportSchema = z.object({
  reportedId: z.string().trim().min(1),
  reason: z.string().trim().min(2, { error: "Please select a reason" }).max(120),
  details: z
    .string()
    .trim()
    .max(500, { error: "Details must be 500 characters or fewer" })
    .optional(),
});

export const sendMessageSchema = z.object({
  conversationId: z.string().trim().min(1),
  content: z
    .string()
    .trim()
    .min(1, { error: "Message cannot be empty" })
    .max(2000, { error: "Message is too long (max 2000 characters)" }),
});

export const updateRetentionSchema = z.object({
  conversationId: z.string().trim().min(1),
  retentionMode: z.enum(RetentionMode),
});

export const reportStatusSchema = z.object({
  reportId: z.string().trim().min(1),
  status: z.enum(ReportStatus),
});

export const adminBanSchema = z.object({
  userId: z.string().trim().min(1),
  action: z.enum(["BAN_1D", "BAN_7D", "BAN_30D", "BAN_CUSTOM", "BAN_PERM", "UNBAN"]),
  customUntil: z.string().optional(),
});
