import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";

export async function requireAdmin() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
