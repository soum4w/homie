import { z } from "zod";
import { FeedGenderPreference } from "@/generated/prisma/client";

export const settingsSchema = z.object({
  isVisible: z.boolean(),
  hideFromGenders: z.array(z.enum(["MALE", "FEMALE"])).max(2),
  showInFeed: z.enum(FeedGenderPreference),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
