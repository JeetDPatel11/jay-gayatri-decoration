import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  createSessionToken,
  credentialsMatch,
  sessionCookie,
} from "@/lib/auth";

export async function POST(request: Request) {
  const body = (await request.json()) as { username?: string; password?: string };
  const username = body.username?.trim() ?? "";
  const password = body.password ?? "";

  if (!credentialsMatch(username, password)) {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const jar = await cookies();
  const cookie = sessionCookie(createSessionToken());
  jar.set(cookie);

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const jar = await cookies();
  const cookie = clearSessionCookie();
  jar.set(cookie);
  return NextResponse.json({ ok: true });
}
