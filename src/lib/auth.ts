import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DEVELOPMENT_SECRET = "dev-only-secret-change-me";

function secret() {
  const configuredSecret = process.env.AUTH_SECRET?.trim();
  if (configuredSecret) return configuredSecret;
  return process.env.NODE_ENV === "development" ? DEVELOPMENT_SECRET : null;
}

function credentials() {
  const isDevelopment = process.env.NODE_ENV === "development";
  const username = process.env.ADMIN_USERNAME?.trim() || (isDevelopment ? "admin" : null);
  const password = process.env.ADMIN_PASSWORD || (isDevelopment ? "changeme" : null);
  return username && password ? { username, password } : null;
}

function authConfigured() {
  return Boolean(credentials() && secret());
}

function sign(payload: string) {
  const signingSecret = secret();
  if (!signingSecret) return null;
  return createHmac("sha256", signingSecret).update(payload).digest("base64url");
}

export function createSessionToken() {
  if (!authConfigured()) throw new Error("Admin authentication is not configured");
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", exp: Date.now() + WEEK_MS }),
  ).toString("base64url");
  const signature = sign(payload);
  if (!signature) throw new Error("Admin authentication is not configured");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token || !authConfigured()) {
    return false;
  }
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return false;
  }

  const expected = sign(payload);
  if (!expected) return false;
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      role?: string;
      exp?: number;
    };
    return data.role === "admin" && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function credentialsMatch(username: string, password: string) {
  const expected = credentials();
  if (!expected || !secret()) return false;
  return username === expected.username && password === expected.password;
}

export async function isAdminRequest() {
  const jar = await cookies();
  return verifySessionToken(jar.get(COOKIE_NAME)?.value);
}

export function sessionCookie(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: WEEK_MS / 1000,
    secure: process.env.NODE_ENV === "production",
  };
}

export function clearSessionCookie() {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  };
}

export { COOKIE_NAME };
