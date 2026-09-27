import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { prisma } from "@/lib/prisma";

const MAX_SUBMISSIONS_PER_HOUR = 5;
const WINDOW_MS = 60 * 60 * 1000;
const DEVELOPMENT_SECRET = "dev-only-secret-change-me";

function clientIp(headers: Headers) {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp && isIP(realIp)) return realIp;

  if (process.env.NODE_ENV !== "development") return null;
  const forwardedIp = headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  if (forwardedIp && isIP(forwardedIp)) return forwardedIp;

  return "127.0.0.1";
}

export async function allowEnquirySubmission(headers: Headers) {
  const ip = clientIp(headers);
  const secret = process.env.AUTH_SECRET?.trim() ||
    (process.env.NODE_ENV === "development" ? DEVELOPMENT_SECRET : null);
  if (!ip || !secret) return { allowed: false, unavailable: true, retryAfter: 0 };

  const now = new Date();
  const windowStart = new Date(Math.floor(now.getTime() / WINDOW_MS) * WINDOW_MS);
  const expiresAt = new Date(windowStart.getTime() + WINDOW_MS * 2);
  const identifier = createHmac("sha256", secret)
    .update(`${ip}:${windowStart.toISOString()}`)
    .digest("hex");

  await prisma.enquiryRateLimit.deleteMany({ where: { expiresAt: { lt: now } } });

  const rows = await prisma.$queryRaw<Array<{ attempts: number }>>`
    INSERT INTO "EnquiryRateLimit" ("id", "windowStart", "attempts", "expiresAt")
    VALUES (${identifier}, ${windowStart}, 1, ${expiresAt})
    ON CONFLICT ("id") DO UPDATE
      SET "attempts" = "EnquiryRateLimit"."attempts" + 1
    RETURNING "attempts"
  `;

  return {
    allowed: rows[0]?.attempts <= MAX_SUBMISSIONS_PER_HOUR,
    unavailable: false,
    retryAfter: Math.max(1, Math.ceil((windowStart.getTime() + WINDOW_MS - now.getTime()) / 1000)),
  };
}
