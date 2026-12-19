"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { utapi } from "@/lib/utapi";
import {
  settingsSchema,
  type SettingsInput,
} from "@/lib/validations/settings.schema";

export async function updateSettingsAction(
  input: SettingsInput
): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Invalid settings values." };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVisible: parsed.data.isVisible,
        hideFromGenders: parsed.data.hideFromGenders,
        showInFeed: parsed.data.showInFeed,
      },
      select: { id: true },
    });

    revalidatePath("/settings");
    revalidatePath("/people");
    return { success: true };
  } catch (err) {
    console.error("Settings update error:", err);
    return { error: "Failed to save settings. Please try again." };
  }
}

export async function deleteAccountAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const photos = await prisma.photo.findMany({
    where: { userId: user.id },
    select: { fileKey: true },
  });

  if (photos.length > 0) {
    await utapi.deleteFiles(photos.map((p) => p.fileKey)).catch((err) => {
      console.error("Failed to delete user photos from UploadThing:", err);
    });
  }

  await prisma.user.delete({ where: { id: user.id } });
  await clearSessionCookie();
  redirect("/login");
}
