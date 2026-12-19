


import { z } from "zod";

export const signupSchema = z.object({
  email: z
    .email({ error: "Enter a valid email address" })
    .trim()
    .toLowerCase(),
  password: z
    .string()
    .min(8, { error: "Password must be at least 8 characters" })
    .max(72, { error: "Password must be 72 characters or fewer" }),
});

export const loginSchema = z.object({
  email: z
    .email({ error: "Enter a valid email address" })
    .trim()
    .toLowerCase(),
  password: z.string().min(1, { error: "Password is required" }),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

