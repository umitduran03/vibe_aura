import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "vibe_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export const ADMIN_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: ADMIN_SESSION_TTL_SECONDS,
};

function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.trim().length === 0) {
    return null;
  }
  return password;
}

export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null;
}

function getSessionSecret(): string | null {
  const password = getAdminPassword();
  if (!password) return null;
  return crypto
    .createHash("sha256")
    .update(`vibe-admin-session:${password}`)
    .digest("hex");
}

function signExpiry(expiresAtMs: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(expiresAtMs)
    .digest("hex");
}

export function verifyAdminPassword(input: string): boolean {
  const configured = getAdminPassword();
  if (!configured || typeof input !== "string" || input.length === 0) {
    return false;
  }

  const inputDigest = crypto.createHash("sha256").update(input).digest();
  const configuredDigest = crypto.createHash("sha256").update(configured).digest();
  return crypto.timingSafeEqual(inputDigest, configuredDigest);
}

export function createAdminSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const expiresAtMs = String(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000);
  const signature = signExpiry(expiresAtMs, secret);
  return `${expiresAtMs}.${signature}`;
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  const secret = getSessionSecret();
  if (!secret || !token || typeof token !== "string") {
    return false;
  }

  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) return false;

  const expiresAtMs = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!/^\d+$/.test(expiresAtMs) || !/^[0-9a-f]{64}$/i.test(providedSig)) {
    return false;
  }

  const expiresAt = Number(expiresAtMs);
  if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    return false;
  }

  const expectedSig = signExpiry(expiresAtMs, secret);
  const providedBuf = Buffer.from(providedSig, "hex");
  const expectedBuf = Buffer.from(expectedSig, "hex");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function verifyAdminRequest(req: NextRequest): boolean {
  if (!isAdminConfigured()) return false;
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function isAdminServerAuthenticated(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
