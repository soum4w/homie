// src/app/(onboarding)/onboarding/page.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/actions/auth.actions";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.onboardingCompleted) redirect("/people");

  const photos = await prisma.photo.findMany({
    where: { userId: user.id },
    orderBy: { order: "asc" },
    select: { id: true, url: true },
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Homie</h1>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <Button type="submit" variant="ghost" size="sm">
            Log out
          </Button>
        </form>
      </div>

      <OnboardingForm initialPhotos={photos} />
    </main>
  );
}