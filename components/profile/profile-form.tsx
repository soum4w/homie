"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Diet,
  HabitFrequency,
  LivingStatus,
  PoliticalView,
  Religion,
} from "@/generated/prisma/enums";
import { updateProfileAction } from "@/actions/profile.actions";
import {
  CAUSE_PRESETS,
  DIET_OPTIONS,
  HABIT_OPTIONS,
  INTEREST_PRESETS,
  LANGUAGE_PRESETS,
  LIVING_STATUS_OPTIONS,
  POLITICAL_VIEW_OPTIONS,
  RELIGION_OPTIONS,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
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
  ProfilePhotoManager,
  type ProfilePhoto,
} from "@/components/profile/profile-photo-manager";
import { TagSelector } from "@/components/profile/tag-selector";

const NONE_OPTION = { value: "__NONE__", label: "Not specified" };

export interface EditableProfile {
  name: string;
  city: string;
  area: string;
  state: string;
  livingStatus: LivingStatus;
  religion: Religion | null;
  sleepTime: string;
  wakeUpTime: string;
  diet: Diet | null;
  drinking: HabitFrequency | null;
  smoking: HabitFrequency | null;
  anything_else: string;
  profession: string;
  politics: PoliticalView | null;
  interests: string[];
  causes: string[];
  languages: string[];
  photos: ProfilePhoto[];
}

export function ProfileForm({ initial }: { initial: EditableProfile }) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [city, setCity] = useState(initial.city);
  const [area, setArea] = useState(initial.area);
  const [stateVal, setStateVal] = useState(initial.state);
  const [livingStatus, setLivingStatus] = useState<LivingStatus>(
    initial.livingStatus
  );
  const [religion, setReligion] = useState<string>(
    initial.religion ?? "__NONE__"
  );
  const [sleepTime, setSleepTime] = useState(initial.sleepTime);
  const [wakeUpTime, setWakeUpTime] = useState(initial.wakeUpTime);
  const [diet, setDiet] = useState<string>(initial.diet ?? "__NONE__");
  const [drinking, setDrinking] = useState<string>(
    initial.drinking ?? "__NONE__"
  );
  const [smoking, setSmoking] = useState<string>(initial.smoking ?? "__NONE__");
  const [anythingElse, setAnythingElse] = useState(initial.anything_else);
  const [profession, setProfession] = useState(initial.profession);
  const [politics, setPolitics] = useState<string>(
    initial.politics ?? "__NONE__"
  );
  const [interests, setInterests] = useState<string[]>(initial.interests);
  const [causes, setCauses] = useState<string[]>(initial.causes);
  const [languages, setLanguages] = useState<string[]>(initial.languages);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const fromSelect = <T extends string>(v: string): T | undefined =>
    v === "__NONE__" ? undefined : (v as T);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    const res = await updateProfileAction({
      name,
      city,
      area: area || undefined,
      state: stateVal || undefined,
      livingStatus,
      religion: fromSelect<Religion>(religion),
      sleepTime: sleepTime || undefined,
      wakeUpTime: wakeUpTime || undefined,
      diet: fromSelect<Diet>(diet),
      drinking: fromSelect<HabitFrequency>(drinking),
      smoking: fromSelect<HabitFrequency>(smoking),
      anything_else: anythingElse || undefined,
      profession: profession || undefined,
      politics: fromSelect<PoliticalView>(politics),
      interests,
      causes,
      languages,
    });

    setSaving(false);

    if (res.error) {
      setError(res.error);
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      return;
    }

    setSuccess("Profile updated!");
    router.refresh();
    setTimeout(() => setSuccess(null), 4000);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Profile</CardTitle>
        <CardDescription>
          Manage your photos, location, habits, interests, causes, and languages.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <ProfilePhotoManager initialPhotos={initial.photos} />

        <Separator />

        <form onSubmit={handleSubmit} className="space-y-6">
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

          {/* Basics */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {fieldErrors.name?.[0] && (
                <p className="text-xs text-destructive">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profession">Work / Profession</Label>
              <Input
                id="profession"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="e.g. Software Engineer, Designer, Student"
              />
            </div>
          </div>

          {/* Location */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="city">
                City <span className="text-destructive">*</span>
              </Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
              {fieldErrors.city?.[0] && (
                <p className="text-xs text-destructive">{fieldErrors.city[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="area">Area / Locality</Label>
              <Input
                id="area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
              />
            </div>
          </div>

          {/* Living Status */}
          <div className="space-y-2">
            <Label>Current Living Status</Label>
            <Select
              value={livingStatus}
              onValueChange={(v) => {
                if (v) setLivingStatus(v as LivingStatus);
              }}
              items={LIVING_STATUS_OPTIONS}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select living status" />
              </SelectTrigger>
              <SelectContent>
                {LIVING_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Lifestyle, Beliefs & Politics */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Religion</Label>
              <Select
                value={religion}
                onValueChange={(v) => v && setReligion(v)}
                items={[NONE_OPTION, ...RELIGION_OPTIONS]}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select religion" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_OPTION.value}>
                    {NONE_OPTION.label}
                  </SelectItem>
                  {RELIGION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Political views</Label>
              <Select
                value={politics}
                onValueChange={(v) => v && setPolitics(v)}
                items={[NONE_OPTION, ...POLITICAL_VIEW_OPTIONS]}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="What are your political views?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_OPTION.value}>
                    {NONE_OPTION.label}
                  </SelectItem>
                  {POLITICAL_VIEW_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Diet</Label>
              <Select
                value={diet}
                onValueChange={(v) => v && setDiet(v)}
                items={[NONE_OPTION, ...DIET_OPTIONS]}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select diet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_OPTION.value}>
                    {NONE_OPTION.label}
                  </SelectItem>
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
              <Input
                id="sleepTime"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                placeholder="e.g. 11:30 PM"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wakeUpTime">Usually wake up around</Label>
              <Input
                id="wakeUpTime"
                value={wakeUpTime}
                onChange={(e) => setWakeUpTime(e.target.value)}
                placeholder="e.g. 7:30 AM"
              />
            </div>

            <div className="space-y-2">
              <Label>Drinking</Label>
              <Select
                value={drinking}
                onValueChange={(v) => v && setDrinking(v)}
                items={[NONE_OPTION, ...HABIT_OPTIONS]}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_OPTION.value}>
                    {NONE_OPTION.label}
                  </SelectItem>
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
              <Select
                value={smoking}
                onValueChange={(v) => v && setSmoking(v)}
                items={[NONE_OPTION, ...HABIT_OPTIONS]}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_OPTION.value}>
                    {NONE_OPTION.label}
                  </SelectItem>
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
              rows={3}
              maxLength={500}
              value={anythingElse}
              onChange={(e) => setAnythingElse(e.target.value)}
            />
          </div>

          <Separator />

          {/* Tag Sections */}
          <TagSelector
            label="Interests & Hobbies"
            description="Pick from the list or add your own."
            presets={INTEREST_PRESETS}
            value={interests}
            onChange={setInterests}
            placeholder="Add a custom interest or hobby..."
          />

          <TagSelector
            label="Causes & Communities"
            description="Share causes or communities that matter to you."
            presets={CAUSE_PRESETS}
            value={causes}
            onChange={setCauses}
            placeholder="Add a cause or community..."
          />

          <TagSelector
            label="Languages"
            description="What languages do you know or speak? Pick presets or add manually."
            presets={LANGUAGE_PRESETS}
            value={languages}
            onChange={setLanguages}
            placeholder="Add another language..."
          />

          <Button type="submit" disabled={saving} className="w-full sm:w-auto">
            {saving ? "Saving changes..." : "Save Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
