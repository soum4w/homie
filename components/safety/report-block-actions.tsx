"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Flag01Icon, UserBlock01Icon } from "@hugeicons/core-free-icons";
import { blockUserAction, reportUserAction } from "@/actions/safety.actions";
import { REPORT_REASON_OPTIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const REASON_ITEMS = REPORT_REASON_OPTIONS.map((r) => ({ value: r, label: r }));

export function ReportBlockActions({
  targetUserId,
  targetName,
  onBlocked,
  compact = false,
}: {
  targetUserId: string;
  targetName: string;
  onBlocked?: () => void;
  compact?: boolean;
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASON_OPTIONS[0]);
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleReport(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const res = await reportUserAction({
      reportedId: targetUserId,
      reason,
      details: details.trim() || undefined,
    });

    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setDetails("");
    setReportOpen(false);
    setFeedback("Report submitted. Our team will review it.");
    setTimeout(() => setFeedback(null), 4000);
  }

  async function handleBlock() {
    setError(null);
    setIsSubmitting(true);
    const res = await blockUserAction(targetUserId);
    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setBlockOpen(false);
    onBlocked?.();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size={compact ? "icon-sm" : "sm"}
        title={`Report ${targetName}`}
        aria-label={`Report ${targetName}`}
        onClick={() => {
          setError(null);
          setReportOpen(true);
        }}
        className="text-muted-foreground hover:text-destructive"
      >
        <HugeiconsIcon icon={Flag01Icon} strokeWidth={2} className="size-4" />
        {!compact && <span>Report</span>}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size={compact ? "icon-sm" : "sm"}
        title={`Block ${targetName}`}
        aria-label={`Block ${targetName}`}
        onClick={() => {
          setError(null);
          setBlockOpen(true);
        }}
        className="text-muted-foreground hover:text-destructive"
      >
        <HugeiconsIcon icon={UserBlock01Icon} strokeWidth={2} className="size-4" />
        {!compact && <span>Block</span>}
      </Button>

      {feedback && (
        <span className="text-xs text-emerald-600 dark:text-emerald-400">
          {feedback}
        </span>
      )}

      {/* Report Dialog */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report {targetName}</DialogTitle>
            <DialogDescription>
              Let our admin team know what went wrong. Reports are confidential.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleReport} className="space-y-4">
            {error && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <div className="space-y-2">
              <Label>Reason</Label>
              <Select
                value={reason}
                onValueChange={(val) => {
                  if (typeof val === "string") setReason(val);
                }}
                items={REASON_ITEMS}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  {REASON_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`report-details-${targetUserId}`}>
                Additional details (optional)
              </Label>
              <Textarea
                id={`report-details-${targetUserId}`}
                rows={3}
                maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share any context that helps us review this report."
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReportOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit report"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Block Confirmation */}
      <AlertDialog open={blockOpen} onOpenChange={setBlockOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {targetName}?</AlertDialogTitle>
            <AlertDialogDescription>
              You won&apos;t see each other in People, Say Hi, or Chats anymore.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogClose
              render={
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              }
            />
            <Button
              type="button"
              variant="destructive"
              onClick={handleBlock}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Blocking..." : "Block user"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
