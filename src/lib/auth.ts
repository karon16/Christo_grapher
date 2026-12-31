import crypto from "crypto";
import { cookies } from "next/headers";
import { getAdminEmail, isSupabaseConfigured } from "./supabase/config";
import { createServerSupabaseClient } from "./supabase/server";
import type { AdminSession } from "./types";

const LOCAL_COOKIE_NAME = "cbh_local_admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getLocalSecret(): string {
  const configured = process.env.LOCAL_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  // Dev-only fallback so local preview sessions remain valid across HMR.
  return crypto
    .createHash("sha256")
    .update(`cbh-local-dev:${process.cwd()}`)
    .digest("hex");
}

export function getLocalAdminPassword(): string | null {
  const configured = process.env.LOCAL_ADMIN_PASSWORD?.trim();
  if (configured && configured.length > 0) return configured;
  if (process.env.NODE_ENV !== "production") {
    return "admin-local-preview";
  }
  return null;
}

export function createLocalSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
    })
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getLocalSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyLocalSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;

  const expected = crypto
    .createHmac("sha256", getLocalSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { email?: string; exp?: number };
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded.email || "local-admin@preview";
  } catch {
    return null;
  }
}

export function verifyLocalPassword(input: string): boolean {
  const expected = getLocalAdminPassword();
  if (!expected) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function setLocalSessionCookie(email: string): Promise<void> {
  const cookieStore = await cookies();
  const token = createLocalSessionToken(email);
  cookieStore.set(LOCAL_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearLocalSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(LOCAL_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSession> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        return { authenticated: false, email: null, mode: "supabase" };
      }

      const requiredEmail = getAdminEmail();
      if (requiredEmail && user.email?.toLowerCase() !== requiredEmail) {
        return { authenticated: false, email: null, mode: "supabase" };
      }

      return {
        authenticated: true,
        email: user.email ?? null,
        mode: "supabase",
      };
    } catch {
      return { authenticated: false, email: null, mode: "supabase" };
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(LOCAL_COOKIE_NAME)?.value;
  const email = verifyLocalSessionToken(token);
  return {
    authenticated: Boolean(email),
    email,
    mode: "local",
  };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session.authenticated) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function requireAdminPage(): Promise<AdminSession> {
  const { redirect } = await import("next/navigation");
  const { connection } = await import("next/server");
  await connection();
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect("/admin/login");
  }
  return session;
}
