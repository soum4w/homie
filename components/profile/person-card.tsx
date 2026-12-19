"use client";

import { useState } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  Home01Icon,
  Location01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type {
  Diet,
  Gender,
  HabitFrequency,
  LivingStatus,
  PoliticalView,
  Religion,
} from "@/generated/prisma/enums";
import {
  DIET_OPTIONS,
  GENDER_OPTIONS,
  HABIT_OPTIONS,
  LIVING_STATUS_OPTIONS,
  POLITICAL_VIEW_OPTIONS,
  RELIGION_OPTIONS,
  formatLocation,
  labelFor,
} from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ReportBlockActions } from "@/components/safety/report-block-actions";

export interface PersonCardProfile {
  id: string;
  name: string | null;
  gender: Gender | null;
  city: string | null;
  area: string | null;
  state: string | null;
  religion: Religion | null;
  sleepTime: string | null;
  wakeUpTime: string | null;
  diet: Diet | null;
  drinking: HabitFrequency | null;
  smoking: HabitFrequency | null;
  livingStatus: LivingStatus | null;
  anything_else: string | null;
  profession: string | null;
  politics: PoliticalView | null;
  interests: string[];
  causes: string[];
  languages: string[];
  photos: { id: string; url: string }[];
}

export function PersonCard({
  profile,
  matchBadge,
  primaryLabel = "Say Hi",
  secondaryLabel = "Skip",
  onPrimary,
  onSecondary,
  onBlocked,
  isPending = false,
}: {
  profile: PersonCardProfile;
  matchBadge?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimary: () => void;
  onSecondary: () => void;
  onBlocked: () => void;
  isPending?: boolean;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = profile.photos;
  const activePhoto = photos[photoIndex] ?? photos[0];

  const location = formatLocation({
    area: profile.area,
    city: profile.city,
    state: profile.state,
  });

  const displayName = profile.name ?? "Homie User";
  const genderLabel = labelFor(GENDER_OPTIONS, profile.gender);
  const livingOption = LIVING_STATUS_OPTIONS.find(
    (o) => o.value === profile.livingStatus
  );
  const religionLabel = labelFor(RELIGION_OPTIONS, profile.religion);
  const dietLabel = labelFor(DIET_OPTIONS, profile.diet);
  const drinkingLabel = labelFor(HABIT_OPTIONS, profile.drinking);
  const smokingLabel = labelFor(HABIT_OPTIONS, profile.smoking);
  const politicsLabel = labelFor(POLITICAL_VIEW_OPTIONS, profile.politics);

  const habitItems = [
    dietLabel && `Diet: ${dietLabel}`,
    profile.sleepTime && `Sleeps: ${profile.sleepTime}`,
    profile.wakeUpTime && `Wakes: ${profile.wakeUpTime}`,
    drinkingLabel && `Drinking: ${drinkingLabel}`,
    smokingLabel && `Smoking: ${smokingLabel}`,
    religionLabel && `Religion: ${religionLabel}`,
    politicsLabel && `Politics: ${politicsLabel}`,
  ].filter(Boolean) as string[];

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-col lg:flex-row">
        {/* Photo section */}
        <div className="relative aspect-[4/5] w-full shrink-0 bg-muted lg:aspect-auto lg:min-h-[460px] lg:w-[340px]">
          {activePhoto ? (
            <Image
              src={activePhoto.url}
              alt={displayName}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 340px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No photo
            </div>
          )}

          {photos.length > 1 && (
            <>
              <div className="absolute inset-x-3 top-3 flex gap-1">
                {photos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`View photo ${idx + 1}`}
                    onClick={() => setPhotoIndex(idx)}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      idx === photoIndex ? "bg-white" : "bg-white/40"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setPhotoIndex((i) => (i === 0 ? photos.length - 1 : i - 1))
                }
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70"
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setPhotoIndex((i) => (i === photos.length - 1 ? 0 : i + 1))
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white hover:bg-black/70"
              >
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
              </button>
            </>
          )}

          {matchBadge && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="default" className="bg-black/70 text-white backdrop-blur">
                {matchBadge}
              </Badge>
            </div>
          )}
        </div>

        {/* Profile Details + Right-side Tick / Cross Actions */}
        <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold tracking-tight">{displayName}</h2>
                  {genderLabel && <Badge variant="secondary">{genderLabel}</Badge>}
                </div>

                {location && (
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <HugeiconsIcon icon={Location01Icon} strokeWidth={2} className="size-4 shrink-0" />
                    <span>{location}</span>
                  </p>
                )}

                {livingOption && (
                  <p className="flex items-center gap-1.5 text-sm text-foreground/85">
                    <HugeiconsIcon icon={Home01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
                    <span>{livingOption.label}</span>
                  </p>
                )}

                {profile.profession && (
                  <p className="flex items-center gap-1.5 text-sm text-foreground/85">
                    <HugeiconsIcon icon={Briefcase01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
                    <span>{profile.profession}</span>
                  </p>
                )}
              </div>

              {profile.anything_else && (
                <p className="rounded-xl bg-muted/60 p-3 text-sm leading-relaxed">
                  {profile.anything_else}
                </p>
              )}

              {habitItems.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Lifestyle & Habits
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {habitItems.map((item) => (
                      <Badge key={item} variant="outline">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {profile.interests.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Interests
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.interests.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {profile.causes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Causes & Communities
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.causes.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {profile.languages.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Languages
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.languages.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right side Tick & Cross Buttons */}
            <div className="flex shrink-0 flex-col items-center gap-3 pt-1">
              <Button
                type="button"
                size="icon-lg"
                disabled={isPending}
                onClick={onPrimary}
                title={primaryLabel}
                aria-label={primaryLabel}
                className="size-12 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} className="size-6" />
              </Button>
              <span className="text-[11px] font-medium text-muted-foreground">
                {primaryLabel}
              </span>

              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                disabled={isPending}
                onClick={onSecondary}
                title={secondaryLabel}
                aria-label={secondaryLabel}
                className="mt-1 size-12 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10"
              >
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.5} className="size-6" />
              </Button>
              <span className="text-[11px] font-medium text-muted-foreground">
                {secondaryLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end border-t pt-3">
            <ReportBlockActions
              targetUserId={profile.id}
              targetName={displayName}
              onBlocked={onBlocked}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
