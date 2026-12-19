


// src/lib/validations/onboarding.schema.ts
import { z } from "zod";
import {
  Diet,
  Gender,
  HabitFrequency,
  LivingStatus,
  Religion,
} from "@/generated/prisma/client";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalString = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max).optional()
  );

export const onboardingSchema = z.object({
  // Required
  name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters" })
    .max(60, { error: "Name is too long" }),
  gender: z.enum(Gender, { error: "Please select your gender" }),
  city: z
    .string()
    .trim()
    .min(2, { error: "City is required" })
    .max(80),
  area: optionalString(80),
  state: optionalString(80),
  livingStatus: z.enum(LivingStatus, {
    error: "Please select your living status",
  }),

  // Optional
  religion: z.preprocess(emptyToUndefined, z.enum(Religion).optional()),
  sleepTime: optionalString(40),
  wakeUpTime: optionalString(40),
  diet: z.preprocess(emptyToUndefined, z.enum(Diet).optional()),
  drinking: z.preprocess(emptyToUndefined, z.enum(HabitFrequency).optional()),
  smoking: z.preprocess(emptyToUndefined, z.enum(HabitFrequency).optional()),
  anything_else: optionalString(500),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;


