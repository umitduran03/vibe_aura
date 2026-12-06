import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_OPTIONS,
  createAdminSessionToken,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/admin-auth";

const MAX_FAILED_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

type AttemptBucket = { count: number; resetAt: number };
const failedAttemptsByIp = new Map<string, AttemptBucket>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "unknown";
}

function getActiveBucket(ip: string, now: number): AttemptBucket | null {
  const bucket = failedAttemptsByIp.get(ip);
  if (!bucket) return null;
  if (now >= bucket.resetAt) {
    failedAttemptsByIp.delete(ip);
    return null;
  }
  return bucket;
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD ortam değişkeni ayarlanmamış." },
      { status: 503 }
    );
  }

  const now = Date.now();
  const ip = getClientIp(req);
  const existing = getActiveBucket(ip, now);

  if (existing && existing.count >= MAX_FAILED_ATTEMPTS) {
    const retryMinutes = Math.max(1, Math.ceil((existing.resetAt - now) / 60000));
    return NextResponse.json(
      { error: `Çok fazla hatalı deneme. ${retryMinutes} dakika sonra tekrar deneyin.` },
      { status: 429 }
    );
  }

  let password = "";
  try {
    const body = await req.json();
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  if (!verifyAdminPassword(password)) {
    const bucket = existing ?? { count: 0, resetAt: now + WINDOW_MS };
    bucket.count += 1;
    failedAttemptsByIp.set(ip, bucket);
    return NextResponse.json({ error: "Şifre hatalı." }, { status: 401 });
  }

  failedAttemptsByIp.delete(ip);

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Oturum oluşturulamadı." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, ADMIN_COOKIE_OPTIONS);
  return res;
}
