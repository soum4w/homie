import { z } from "zod";
import {
  Diet,
  HabitFrequency,
  LivingStatus,
  PoliticalView,
  Religion,
} from "@/generated/prisma/client";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalString = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const stringTagList = z
  .array(z.string().trim().min(1).max(60))
  .max(30)
  .transform((items) => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of items) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    }
    return result;
  });

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters" })
    .max(60, { error: "Name is too long" }),
  city: z.string().trim().min(2, { error: "City is required" }).max(80),
  area: optionalString(80),
  state: optionalString(80),
  livingStatus: z.enum(LivingStatus, {
    error: "Please select your living status",
  }),
  religion: z.preprocess(emptyToUndefined, z.enum(Religion).optional()),
  sleepTime: optionalString(40),
  wakeUpTime: optionalString(40),
  diet: z.preprocess(emptyToUndefined, z.enum(Diet).optional()),
  drinking: z.preprocess(emptyToUndefined, z.enum(HabitFrequency).optional()),
  smoking: z.preprocess(emptyToUndefined, z.enum(HabitFrequency).optional()),
  anything_else: optionalString(500),
  profession: optionalString(100),
  politics: z.preprocess(emptyToUndefined, z.enum(PoliticalView).optional()),
  interests: stringTagList.default([]),
  causes: stringTagList.default([]),
  languages: stringTagList.default([]),
});

export type ProfileInput = z.infer<typeof profileSchema>;
