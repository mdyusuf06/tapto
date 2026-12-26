import crypto from "crypto";
import type { NextRequest, NextResponse } from "next/server";
import { verifySupabaseAdminUser } from "@/lib/supabaseServer";

export const ADMIN_COOKIE_NAME = "tapto_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSigningSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET;
  if (explicit && explicit.length >= 16) return explicit;

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const adminPasscode = process.env.ADMIN_PASSCODE;
  if (!serviceKey && !adminPasscode) return null;

  return crypto
    .createHash("sha256")
    .update(`tapto-session:${serviceKey || ""}:${adminPasscode || ""}`)
    .digest("hex");
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Burn equal time before returning false
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createSignedAdminSessionToken(subject: string): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({ sub: subject, role: "admin", exp }),
    "utf8"
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySignedAdminSessionToken(token: string): boolean {
  const secret = getSigningSecret();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return false;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!timingSafeEqualStrings(providedSig, expectedSig)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    if (parsed.role !== "admin") return false;
    if (typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function attachAdminSessionCookie(
  response: NextResponse,
  token: string
): void {
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function verifyPasscodeServerSide(providedPasscode: string): boolean {
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected || !providedPasscode) return false;
  return timingSafeEqualStrings(providedPasscode, expected);
}

export async function verifyAdminRequest(request: NextRequest): Promise<{
  authorized: boolean;
  status: 200 | 401 | 403;
  method?: "supabase-ssr" | "signed-cookie";
  userId?: string;
}> {
  // 1. Primary: Verify @supabase/ssr user session with supabase.auth.getUser()
  const supaCheck = await verifySupabaseAdminUser();
  if (supaCheck.authenticated) {
    if (supaCheck.authorized) {
      return {
        authorized: true,
        status: 200,
        method: "supabase-ssr",
        userId: supaCheck.userId,
      };
    }
    return {
      authorized: false,
      status: 403,
      userId: supaCheck.userId,
    };
  }

  // 2. Verify HMAC-signed HttpOnly admin session cookie (never raw headers or hardcoded defaults)
  const sessionCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (sessionCookie && verifySignedAdminSessionToken(sessionCookie)) {
    return {
      authorized: true,
      status: 200,
      method: "signed-cookie",
    };
  }

  return { authorized: false, status: 401 };
}
