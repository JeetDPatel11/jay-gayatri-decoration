import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  const jar = await cookies();
  jar.set(clearSessionCookie());
  return NextResponse.json({ ok: true });
}
