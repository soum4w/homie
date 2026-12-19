


"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { utapi } from "@/lib/utapi";
import { onboardingSchema } from "@/lib/validations/onboarding.schema";

export type OnboardingActionState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function deleteOnboardingPhotoAction(photoId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const photo = await prisma.photo.findFirst({
    where: { id: photoId, userId: user.id },
    select: { id: true, fileKey: true },
  });

  if (!photo) return { error: "Photo not found" };

  await prisma.photo.delete({ where: { id: photo.id } });
  await utapi.deleteFiles(photo.fileKey).catch((err) => {
    console.error("Failed to delete file from UploadThing:", err);
  });

  revalidatePath("/onboarding");
  return { success: true };
}

export async function completeOnboardingAction(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rawData = {
    name: formData.get("name"),
    gender: formData.get("gender"),
    city: formData.get("city"),
    area: formData.get("area"),
    state: formData.get("state"),
    livingStatus: formData.get("livingStatus"),
    religion: formData.get("religion"),
    sleepTime: formData.get("sleepTime"),
    wakeUpTime: formData.get("wakeUpTime"),
    diet: formData.get("diet"),
    drinking: formData.get("drinking"),
    smoking: formData.get("smoking"),
    anything_else: formData.get("anything_else"),
  };

  const parsed = onboardingSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const photoCount = await prisma.photo.count({
      where: { userId: user.id },
    });

    if (photoCount < 1) {
      return { error: "Please upload at least 1 photo before continuing." };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        ...parsed.data,
        onboardingCompleted: true,
      },
    });

    // Refresh JWT cookie so proxy.ts lets the user into /people immediately
    await setSessionCookie({
      userId: user.id,
      role: user.role,
      onboardingCompleted: true,
    });
  } catch (err) {
    console.error("Onboarding save error:", err);
    return { error: "Could not save your profile. Please try again." };
  }

  redirect("/people");
}