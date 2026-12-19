"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { utapi } from "@/lib/utapi";
import { profileSchema, type ProfileInput } from "@/lib/validations/profile.schema";

export async function updateProfileAction(
  input: ProfileInput
): Promise<{
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  success?: boolean;
}> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        city: parsed.data.city,
        area: parsed.data.area ?? null,
        state: parsed.data.state ?? null,
        livingStatus: parsed.data.livingStatus,
        religion: parsed.data.religion ?? null,
        sleepTime: parsed.data.sleepTime ?? null,
        wakeUpTime: parsed.data.wakeUpTime ?? null,
        diet: parsed.data.diet ?? null,
        drinking: parsed.data.drinking ?? null,
        smoking: parsed.data.smoking ?? null,
        anything_else: parsed.data.anything_else ?? null,
        profession: parsed.data.profession ?? null,
        politics: parsed.data.politics ?? null,
        interests: parsed.data.interests,
        causes: parsed.data.causes,
        languages: parsed.data.languages,
      },
      select: { id: true },
    });

    revalidatePath("/profile");
    revalidatePath("/people");
    revalidatePath("/say-hi");
    return { success: true };
  } catch (err) {
    console.error("Profile update error:", err);
    return { error: "Failed to save profile. Please try again." };
  }
}

export async function deleteProfilePhotoAction(
  photoId: string
): Promise<{ error?: string; success?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const count = await prisma.photo.count({
    where: { userId: user.id },
  });

  if (count <= 1) {
    return { error: "You must keep at least 1 photo on your profile." };
  }

  const photo = await prisma.photo.findFirst({
    where: { id: photoId, userId: user.id },
    select: { id: true, fileKey: true },
  });

  if (!photo) return { error: "Photo not found." };

  await prisma.photo.delete({ where: { id: photo.id } });
  await utapi.deleteFiles(photo.fileKey).catch((err) => {
    console.error("Failed to delete file from UploadThing:", err);
  });

  revalidatePath("/profile");
  revalidatePath("/people");
  return { success: true };
}
