

// src/components/onboarding/onboarding-form.tsx
"use client";

import { useActionState } from "react";
import {
  completeOnboardingAction,
  type OnboardingActionState,
} from "@/actions/onboarding.actions";
import { PhotoUploader, type UploadedPhoto } from "./photo-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "OTHER", label: "Other" },
];

const LIVING_STATUS_OPTIONS = [
  {
    value: "CURRENTLY_LIVING_IN_AN_APARTMENT_FLAT_PG",
    label: "Currently living in an apartment / flat / PG / crib",
  },
  { value: "LOOKING_TO_MOVE_IN", label: "Ready to shift" },
];

const RELIGION_OPTIONS = [
  { value: "HINDUISM", label: "Hinduism" },
  { value: "ISLAM", label: "Islam" },
  { value: "CHRISTIANITY", label: "Christianity" },
  { value: "SIKHISM", label: "Sikhism" },
  { value: "BUDDHISM", label: "Buddhism" },
  { value: "JAINISM", label: "Jainism" },
  { value: "JUDAISM", label: "Judaism" },
  { value: "ATHEIST", label: "Atheist" },
  { value: "AGNOSTIC", label: "Agnostic" },
  { value: "SPIRITUAL", label: "Spiritual" },
  { value: "OTHER", label: "Other" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];

const DIET_OPTIONS = [
  { value: "VEG", label: "Vegetarian" },
  { value: "NON_VEG", label: "Non-Vegetarian" },
  { value: "EGGETARIAN", label: "Eggetarian" },
  { value: "VEGAN", label: "Vegan" },
];

const HABIT_OPTIONS = [
  { value: "NEVER", label: "Never" },
  { value: "SOCIALLY", label: "Socially" },
  { value: "REGULARLY", label: "Regularly" },
];

const initialState: OnboardingActionState = {};

export function OnboardingForm({
  initialPhotos,
}: {
  initialPhotos: UploadedPhoto[];
}) {
  const [state, formAction, isPending] = useActionState(
    completeOnboardingAction,
    initialState
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set up your Homie profile</CardTitle>
        <CardDescription>
          Fill in the basics so people around you can get to know you.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Photo upload runs independently via UploadThing */}
        <PhotoUploader initialPhotos={initialPhotos} />

        <Separator />

        <form action={formAction} className="space-y-6">
          {state.error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.error}
            </p>
          )}

          {/* Basics (Required) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input id="name" name="name" required placeholder="Your name" />
              {state.fieldErrors?.name?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.name[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>
                Gender <span className="text-destructive">*</span>
              </Label>
              <Select name="gender" items={GENDER_OPTIONS} required>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  {GENDER_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {state.fieldErrors?.gender?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.gender[0]}
                </p>
              )}
            </div>
          </div>

          {/* Manual Location */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="city">
                City <span className="text-destructive">*</span>
              </Label>
              <Input id="city" name="city" required placeholder="e.g. Bengaluru" />
              {state.fieldErrors?.city?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.city[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="area">Area / Locality</Label>
              <Input id="area" name="area" placeholder="e.g. Koramangala" />
              {state.fieldErrors?.area?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.area[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" name="state" placeholder="e.g. Karnataka" />
              {state.fieldErrors?.state?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.state[0]}
                </p>
              )}
            </div>
          </div>

          {/* Living Status (Required) */}
          <div className="space-y-2">
            <Label>
              Current Living Status <span className="text-destructive">*</span>
            </Label>
            <Select name="livingStatus" items={LIVING_STATUS_OPTIONS} required>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Are you living in a crib or ready to shift?" />
              </SelectTrigger>
              <SelectContent>
                {LIVING_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {state.fieldErrors?.livingStatus?.[0] && (
              <p className="text-xs text-destructive">
                {state.fieldErrors.livingStatus[0]}
              </p>
            )}
          </div>

          <Separator />

          {/* Optional Details & Habits */}
          <div className="space-y-4">
            <p className="text-sm font-medium text-muted-foreground">
              Lifestyle & Habits (Optional)
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Religion</Label>
                <Select name="religion" items={RELIGION_OPTIONS}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select religion" />
                  </SelectTrigger>
                  <SelectContent>
                    {RELIGION_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Diet</Label>
                <Select name="diet" items={DIET_OPTIONS}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Veg / Non-veg" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIET_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sleepTime">Usually sleep around</Label>
                <Input id="sleepTime" name="sleepTime" placeholder="e.g. 11:30 PM" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="wakeUpTime">Usually wake up around</Label>
                <Input id="wakeUpTime" name="wakeUpTime" placeholder="e.g. 7:30 AM" />
              </div>

              <div className="space-y-2">
                <Label>Drinking</Label>
                <Select name="drinking" items={HABIT_OPTIONS}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    {HABIT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Smoking</Label>
                <Select name="smoking" items={HABIT_OPTIONS}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    {HABIT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="anything_else">Anything else you want to mention</Label>
              <Textarea
                id="anything_else"
                name="anything_else"
                rows={3}
                maxLength={500}
                placeholder="Tell potential roommates about your vibe, work schedule, pets, etc."
              />
              {state.fieldErrors?.anything_else?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.anything_else[0]}
                </p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Saving profile..." : "Finish & Explore Homie"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}