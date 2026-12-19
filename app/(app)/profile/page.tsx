import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/profile/profile-form";

export const instant = false;

export default async function ProfilePage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect("/login");
  if (!sessionUser.onboardingCompleted) redirect("/onboarding");

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      name: true,
      city: true,
      area: true,
      state: true,
      livingStatus: true,
      religion: true,
      sleepTime: true,
      wakeUpTime: true,
      diet: true,
      drinking: true,
      smoking: true,
      anything_else: true,
      profession: true,
      politics: true,
      interests: true,
      causes: true,
      languages: true,
      photos: {
        orderBy: { order: "asc" },
        select: { id: true, url: true },
      },
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Update how other potential roommates see you on Homie.
        </p>
      </div>

      <ProfileForm
        initial={{
          name: user.name ?? "",
          city: user.city ?? "",
          area: user.area ?? "",
          state: user.state ?? "",
          livingStatus: user.livingStatus ?? "LOOKING_TO_MOVE_IN",
          religion: user.religion,
          sleepTime: user.sleepTime ?? "",
          wakeUpTime: user.wakeUpTime ?? "",
          diet: user.diet,
          drinking: user.drinking,
          smoking: user.smoking,
          anything_else: user.anything_else ?? "",
          profession: user.profession ?? "",
          politics: user.politics,
          interests: user.interests,
          causes: user.causes,
          languages: user.languages,
          photos: user.photos,
        }}
      />
    </div>
  );
}
