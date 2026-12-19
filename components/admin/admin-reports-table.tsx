"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ReportStatus } from "@/generated/prisma/enums";
import {
  moderateUserAction,
  updateReportStatusAction,
} from "@/actions/admin.actions";
import { getInitials } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface AdminReportRow {
  id: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  createdAt: string;
  reporter: {
    id: string;
    name: string | null;
    email: string;
  };
  reported: {
    id: string;
    name: string | null;
    email: string;
    photoUrl: string | null;
    isBanned: boolean;
    bannedUntil: string | null;
    isTempBanned: boolean;
  };
}

const FILTER_TABS: { value: "ALL" | ReportStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
  { value: "ALL", label: "All" },
];

export function AdminReportsTable({
  initialReports,
}: {
  initialReports: AdminReportRow[];
}) {
  const router = useRouter();
  const [reports, setReports] = useState(initialReports);
  const [filter, setFilter] = useState<"ALL" | ReportStatus>("PENDING");
  const [customDates, setCustomDates] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleReports =
    filter === "ALL" ? reports : reports.filter((r) => r.status === filter);

  function handleStatus(reportId: string, status: ReportStatus) {
    setError(null);
    setActiveId(reportId);
    startTransition(async () => {
      const res = await updateReportStatusAction({ reportId, status });
      setActiveId(null);
      if (res.error) {
        setError(res.error);
        return;
      }
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status } : r))
      );
      router.refresh();
    });
  }

  function handleModeration(
    userId: string,
    action: "BAN_1D" | "BAN_7D" | "BAN_30D" | "BAN_CUSTOM" | "BAN_PERM" | "UNBAN"
  ) {
    setError(null);
    setActiveId(userId);
    startTransition(async () => {
      const res = await moderateUserAction({
        userId,
        action,
        customUntil: customDates[userId],
      });
      setActiveId(null);
      if (res.error) {
        setError(res.error);
        return;
      }
      setReports((prev) =>
        prev.map((r) =>
          r.reported.id === userId
            ? {
                ...r,
                reported: {
                  ...r.reported,
                  isBanned: res.isBanned ?? r.reported.isBanned,
                  bannedUntil:
                    res.bannedUntil !== undefined
                      ? res.bannedUntil
                      : r.reported.bannedUntil,
                  isTempBanned: res.isTempBanned ?? r.reported.isTempBanned,
                },
              }
            : r
        )
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <Button
            key={tab.value}
            type="button"
            size="sm"
            variant={filter === tab.value ? "default" : "outline"}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {visibleReports.length === 0 ? (
        <Card className="text-center">
          <CardHeader>
            <CardTitle>No reports found</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            There are no {filter === "ALL" ? "" : filter.toLowerCase()} reports to
            review right now.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visibleReports.map((report) => {
            const isTempBanned = report.reported.isTempBanned;
            const reportedName = report.reported.name ?? report.reported.email;
            const busy =
              isPending &&
              (activeId === report.id || activeId === report.reported.id);

            return (
              <Card key={report.id}>
                <CardContent className="space-y-4 pt-1">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Avatar
                        src={report.reported.photoUrl}
                        alt={reportedName}
                        fallback={getInitials(reportedName)}
                        size="lg"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{reportedName}</p>
                          <Badge
                            variant={
                              report.status === "PENDING"
                                ? "warning"
                                : report.status === "RESOLVED"
                                  ? "success"
                                  : "secondary"
                            }
                          >
                            {report.status}
                          </Badge>
                          {report.reported.isBanned && (
                            <Badge variant="destructive">Permanently banned</Badge>
                          )}
                          {!report.reported.isBanned && isTempBanned && (
                            <Badge variant="destructive">
                              Suspended until{" "}
                              {new Date(
                                report.reported.bannedUntil!
                              ).toLocaleDateString()}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {report.reported.email}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Reported by{" "}
                          <span className="font-medium text-foreground">
                            {report.reporter.name ?? report.reporter.email}
                          </span>{" "}
                          on {new Date(report.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Report Status Controls */}
                    <div className="flex flex-wrap gap-2">
                      {report.status !== "RESOLVED" && (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          disabled={busy}
                          onClick={() => handleStatus(report.id, "RESOLVED")}
                        >
                          Mark Resolved
                        </Button>
                      )}
                      {report.status !== "DISMISSED" && (
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => handleStatus(report.id, "DISMISSED")}
                        >
                          Dismiss
                        </Button>
                      )}
                      {report.status !== "PENDING" && (
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => handleStatus(report.id, "PENDING")}
                        >
                          Reopen
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Reason & Details */}
                  <div className="rounded-xl bg-muted/60 p-3 text-sm space-y-1">
                    <p className="font-medium">Reason: {report.reason}</p>
                    {report.details && (
                      <p className="text-muted-foreground">{report.details}</p>
                    )}
                  </div>

                  {/* Moderation Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                    <span className="mr-1 text-xs font-medium text-muted-foreground">
                      Actions:
                    </span>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleModeration(report.reported.id, "BAN_1D")}
                    >
                      Ban 1 day
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleModeration(report.reported.id, "BAN_7D")}
                    >
                      Ban 7 days
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={busy}
                      onClick={() => handleModeration(report.reported.id, "BAN_30D")}
                    >
                      Ban 30 days
                    </Button>

                    <div className="flex items-center gap-1.5">
                      <Input
                        type="datetime-local"
                        className="h-7 w-48 text-xs"
                        value={customDates[report.reported.id] ?? ""}
                        onChange={(e) =>
                          setCustomDates((prev) => ({
                            ...prev,
                            [report.reported.id]: e.target.value,
                          }))
                        }
                      />
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        disabled={busy || !customDates[report.reported.id]}
                        onClick={() =>
                          handleModeration(report.reported.id, "BAN_CUSTOM")
                        }
                      >
                        Custom ban
                      </Button>
                    </div>

                    <Button
                      type="button"
                      size="xs"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => handleModeration(report.reported.id, "BAN_PERM")}
                    >
                      Permanent ban
                    </Button>

                    {(report.reported.isBanned || isTempBanned) && (
                      <Button
                        type="button"
                        size="xs"
                        variant="secondary"
                        disabled={busy}
                        onClick={() => handleModeration(report.reported.id, "UNBAN")}
                      >
                        Unban
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
