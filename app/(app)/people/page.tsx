import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDiscoveryCandidates } from "@/lib/queries/user";
import { PeopleFeed } from "@/components/people/people-feed";

export const instant = false;

export default async function PeoplePage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect("/login");
  if (!sessionUser.onboardingCompleted) redirect("/onboarding");

  const candidates = await getDiscoveryCandidates(sessionUser.id);
  if (!candidates) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">People</h1>
        <p className="text-sm text-muted-foreground">
          Discover potential roommates around you. Tick to say hi, or cross to skip.
        </p>
      </div>

      <PeopleFeed initialCandidates={candidates} />
    </div>
  );
}
