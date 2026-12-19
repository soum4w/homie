import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/settings/settings-form";

export const instant = false;

export default async function SettingsPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect("/login");
  if (!sessionUser.onboardingCompleted) redirect("/onboarding");

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      isVisible: true,
      hideFromGenders: true,
      showInFeed: true,
    },
  });

  if (!user) redirect("/login");

  const hideFromGenders = user.hideFromGenders.filter(
    (g): g is "MALE" | "FEMALE" => g === "MALE" || g === "FEMALE"
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your visibility, feed preferences, and account.
        </p>
      </div>

      <SettingsForm
        initialIsVisible={user.isVisible}
        initialHideFromGenders={hideFromGenders}
        initialShowInFeed={user.showInFeed}
      />
    </div>
  );
}
