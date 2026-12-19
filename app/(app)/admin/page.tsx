import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  AdminReportsTable,
  type AdminReportRow,
} from "@/components/admin/admin-reports-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/people");

  const now = new Date();

  const [reports, pendingCount, totalCount, bannedCount] = await Promise.all([
    prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        reason: true,
        details: true,
        status: true,
        createdAt: true,
        reporter: {
          select: { id: true, name: true, email: true },
        },
        reported: {
          select: {
            id: true,
            name: true,
            email: true,
            isBanned: true,
            bannedUntil: true,
            photos: {
              orderBy: { order: "asc" },
              take: 1,
              select: { url: true },
            },
          },
        },
      },
    }),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.report.count(),
    prisma.user.count({
      where: {
        OR: [{ isBanned: true }, { bannedUntil: { gt: now } }],
      },
    }),
  ]);

  const rows: AdminReportRow[] = reports.map((r) => ({
    id: r.id,
    reason: r.reason,
    details: r.details,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    reporter: r.reporter,
    reported: {
      id: r.reported.id,
      name: r.reported.name,
      email: r.reported.email,
      photoUrl: r.reported.photos[0]?.url ?? null,
      isBanned: r.reported.isBanned,
      bannedUntil: r.reported.bannedUntil
        ? r.reported.bannedUntil.toISOString()
        : null,
      isTempBanned:
        r.reported.bannedUntil !== null &&
        r.reported.bannedUntil.getTime() > now.getTime(),
    },
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Review reported users and manage temporary or permanent bans.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Pending Reports
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{pendingCount}</CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Total Reports
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{totalCount}</CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">
              Active Bans / Suspensions
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{bannedCount}</CardContent>
        </Card>
      </div>

      <AdminReportsTable initialReports={rows} />
    </div>
  );
}
