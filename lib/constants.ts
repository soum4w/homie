import type {
  Diet,
  FeedGenderPreference,
  Gender,
  HabitFrequency,
  LivingStatus,
  PoliticalView,
  Religion,
  RetentionMode,
} from "@/generated/prisma/enums";

export const SKIP_COOLDOWN_DAYS = 30;
export const MAX_PROFILE_PHOTOS = 5;

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "OTHER", label: "Other" },
];

export const HIDE_FROM_GENDER_OPTIONS: { value: "MALE" | "FEMALE"; label: string }[] = [
  { value: "MALE", label: "Males" },
  { value: "FEMALE", label: "Females" },
];

export const FEED_PREFERENCE_OPTIONS: { value: FeedGenderPreference; label: string }[] = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "BOTH", label: "Both" },
];

export const LIVING_STATUS_OPTIONS: { value: LivingStatus; label: string; shortLabel: string }[] = [
  {
    value: "CURRENTLY_LIVING_IN_AN_APARTMENT_FLAT_PG",
    label: "Currently living in an apartment / flat / PG / crib",
    shortLabel: "Has a crib",
  },
  {
    value: "LOOKING_TO_MOVE_IN",
    label: "Ready to shift",
    shortLabel: "Ready to shift",
  },
];

export const RELIGION_OPTIONS: { value: Religion; label: string }[] = [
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

export const DIET_OPTIONS: { value: Diet; label: string }[] = [
  { value: "VEG", label: "Vegetarian" },
  { value: "NON_VEG", label: "Non-Vegetarian" },
  { value: "EGGETARIAN", label: "Eggetarian" },
  { value: "VEGAN", label: "Vegan" },
];

export const HABIT_OPTIONS: { value: HabitFrequency; label: string }[] = [
  { value: "NEVER", label: "Never" },
  { value: "SOCIALLY", label: "Socially" },
  { value: "REGULARLY", label: "Regularly" },
];

export const POLITICAL_VIEW_OPTIONS: { value: PoliticalView; label: string }[] = [
  { value: "APOLITICAL", label: "Apolitical" },
  { value: "MODERATE", label: "Moderate" },
  { value: "LEFT", label: "Left" },
  { value: "RIGHT", label: "Right" },
  { value: "COMMUNIST", label: "Communist" },
  { value: "SOCIALIST", label: "Socialist" },
];

export const RETENTION_OPTIONS: { value: RetentionMode; label: string; description: string }[] = [
  { value: "DAY_1", label: "1 Day", description: "Messages delete after 24 hours" },
  { value: "DAYS_7", label: "7 Days", description: "Messages delete after 7 days" },
];

export const INTEREST_PRESETS = [
  "Cooking",
  "Fitness",
  "Gaming",
  "Music",
  "Reading",
  "Movies & TV",
  "Travel",
  "Photography",
  "Hiking",
  "Yoga",
  "Pets",
  "Coffee",
  "Art & Design",
  "Coding",
  "Sports",
  "Board Games",
  "Cycling",
  "Gardening",
];

export const CAUSE_PRESETS = [
  "Black Lives Matter",
  "Feminism",
  "Environmentalism",
  "LGBTQ+ rights",
  "Trans rights",
  "Mental Health Awareness",
  "Animal Welfare",
  "Climate Action",
  "Human Rights",
];

export const LANGUAGE_PRESETS = [
  "English",
  "Hindi",
  "Bengali",
  "Telugu",
  "Marathi",
  "Tamil",
  "Urdu",
  "Gujarati",
  "Kannada",
  "Odia",
  "Malayalam",
  "Punjabi",
  "Assamese",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Arabic",
  "Portuguese",
  "Japanese",
  "Korean",
  "Russian",
];

export const REPORT_REASON_OPTIONS = [
  "Harassment or bullying",
  "Fake profile or impersonation",
  "Spam or scam",
  "Inappropriate content",
  "Hate speech or discrimination",
  "Safety concern",
  "Other",
];

export function labelFor<T extends string>(
  options: { value: T; label: string }[],
  value: T | null | undefined
): string | null {
  if (!value) return null;
  return options.find((opt) => opt.value === value)?.label ?? value;
}

export function formatLocation(parts: {
  area?: string | null;
  city?: string | null;
  state?: string | null;
}): string {
  return [parts.area, parts.city, parts.state]
    .map((p) => p?.trim())
    .filter(Boolean)
    .join(", ");
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}
