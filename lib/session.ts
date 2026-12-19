


import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const SESSION_COOKIE_NAME = "homie_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; 

export interface SessionPayload extends JWTPayload {
  userId: string;
  role: "USER" | "ADMIN";
  onboardingCompleted: boolean;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: {
  userId: string;
  role: "USER" | "ADMIN";
  onboardingCompleted: boolean;
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify<SessionPayload>(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    if (!payload.userId || !payload.role) return null;
    return payload;
  } catch {
    return null;
  }
}

