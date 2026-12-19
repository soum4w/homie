
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, hashPassword, setSessionCookie, verifyPassword } from "@/lib/auth";
import { loginSchema, signupSchema } from "@/lib/validations/auth.schema";

export type AuthActionState = {
  error?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
  email?: string;
};

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");

  const parsed = signupSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      email: rawEmail,
    };
  }

  const { email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return {
        error: "An account with this email already exists.",
        email,
      };
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
      },
      select: {
        id: true,
        role: true,
        onboardingCompleted: true,
      },
    });

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      onboardingCompleted: user.onboardingCompleted,
    });
  } catch (err) {
    // Handle race condition if two signups hit with the same email simultaneously
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "P2002"
    ) {
      return {
        error: "An account with this email already exists.",
        email,
      };
    }
    console.error("Signup error:", err);
    return {
      error: "Something went wrong creating your account. Please try again.",
      email,
    };
  }

  redirect("/onboarding");
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      email: rawEmail,
    };
  }

  const { email, password } = parsed.data;
  let destination = "/onboarding";

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        passwordHash: true,
        role: true,
        onboardingCompleted: true,
        isBanned: true,
        bannedUntil: true,
      },
    });

    if (!user) {
      return { error: "Invalid email or password.", email };
    }

    const validPassword = await verifyPassword(password, user.passwordHash);
    if (!validPassword) {
      return { error: "Invalid email or password.", email };
    }

    if (user.isBanned) {
      return {
        error: "This account has been permanently suspended.",
        email,
      };
    }

    if (user.bannedUntil && user.bannedUntil.getTime() > Date.now()) {
      return {
        error: `This account is suspended until ${user.bannedUntil.toLocaleDateString()}.`,
        email,
      };
    }

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      onboardingCompleted: user.onboardingCompleted,
    });

    destination = user.onboardingCompleted ? "/people" : "/onboarding";
  } catch (err) {
    console.error("Login error:", err);
    return {
      error: "Something went wrong signing in. Please try again.",
      email,
    };
  }

  redirect(destination);
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}

