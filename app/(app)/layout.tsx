import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPendingSayHiCount } from "@/lib/queries/user";
import { AppNav } from "@/components/layout/app-nav";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.onboardingCompleted) redirect("/onboarding");

  const pendingSayHiCount = await getPendingSayHiCount(user.id);

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 md:flex-row">
      <AppNav
        isAdmin={user.role === "ADMIN"}
        pendingSayHiCount={pendingSayHiCount}
        userName={user.name ?? user.email}
      />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
    </div>
  );
}
