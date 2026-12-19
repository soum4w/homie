"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Logout01Icon } from "@hugeicons/core-free-icons";
import type { FeedGenderPreference } from "@/generated/prisma/enums";
import { logoutAction } from "@/actions/auth.actions";
import {
  deleteAccountAction,
  updateSettingsAction,
} from "@/actions/settings.actions";
import {
  FEED_PREFERENCE_OPTIONS,
  HIDE_FROM_GENDER_OPTIONS,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function SettingsForm({
  initialIsVisible,
  initialHideFromGenders,
  initialShowInFeed,
}: {
  initialIsVisible: boolean;
  initialHideFromGenders: ("MALE" | "FEMALE")[];
  initialShowInFeed: FeedGenderPreference;
}) {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(initialIsVisible);
  const [hideFromGenders, setHideFromGenders] = useState<("MALE" | "FEMALE")[]>(
    initialHideFromGenders
  );
  const [showInFeed, setShowInFeed] =
    useState<FeedGenderPreference>(initialShowInFeed);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  function toggleHideGender(gender: "MALE" | "FEMALE", checked: boolean) {
    setHideFromGenders((prev) => {
      if (checked) {
        return prev.includes(gender) ? prev : [...prev, gender];
      }
      return prev.filter((g) => g !== gender);
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const res = await updateSettingsAction({
      isVisible,
      hideFromGenders,
      showInFeed,
    });

    setSaving(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setSuccess("Settings saved!");
    router.refresh();
    setTimeout(() => setSuccess(null), 4000);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Discovery & Privacy</CardTitle>
          <CardDescription>
            Control who can see your profile and who appears in your People feed.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            {error && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            {success && (
              <p className="rounded-md bg-emerald-500/15 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
                {success}
              </p>
            )}

            {/* Profile Visibility */}
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label htmlFor="isVisible">Profile visibility</Label>
                <p className="text-xs text-muted-foreground">
                  Suggest my profile to other people in People feed. Turn off to
                  hide your profile completely.
                </p>
              </div>
              <Switch
                id="isVisible"
                checked={isVisible}
                onCheckedChange={(checked) => setIsVisible(Boolean(checked))}
              />
            </div>

            <Separator />

            {/* Don't show my profile to */}
            <div className="space-y-3">
              <div>
                <Label>Don&apos;t show my profile to</Label>
                <p className="text-xs text-muted-foreground">
                  Hide your profile from selected genders in their discovery feed.
                </p>
              </div>
              <div className="flex flex-wrap gap-6">
                {HIDE_FROM_GENDER_OPTIONS.map((opt) => {
                  const checked = hideFromGenders.includes(opt.value);
                  return (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-center gap-2 text-sm"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(val) =>
                          toggleHideGender(opt.value, Boolean(val))
                        }
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Show in my feed */}
            <div className="space-y-2">
              <Label>Show in my feed</Label>
              <p className="text-xs text-muted-foreground">
                Choose who appears when you browse People.
              </p>
              <Select
                value={showInFeed}
                onValueChange={(v) => {
                  if (v) setShowInFeed(v as FeedGenderPreference);
                }}
                items={FEED_PREFERENCE_OPTIONS}
              >
                <SelectTrigger className="w-full sm:w-56">
                  <SelectValue placeholder="Select preference" />
                </SelectTrigger>
                <SelectContent>
                  {FEED_PREFERENCE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Account Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Sign out of this device or permanently delete your Homie account.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <form action={logoutAction}>
            <Button type="submit" variant="outline">
              <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} className="size-4" />
              Log out
            </Button>
          </form>

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button type="button" variant="destructive">
                  <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
                  Delete Account
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account permanently?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will delete your profile, uploaded photos, Say Hi requests,
                  and conversations. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose
                  render={
                    <Button type="button" variant="outline" disabled={isDeleting}>
                      Cancel
                    </Button>
                  }
                />
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isDeleting}
                  onClick={() => startDelete(() => deleteAccountAction())}
                >
                  {isDeleting ? "Deleting..." : "Yes, delete my account"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
