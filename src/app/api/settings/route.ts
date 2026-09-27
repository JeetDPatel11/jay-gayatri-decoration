import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SETTINGS_ID } from "@/lib/site-settings";
import { requireAdmin } from "@/lib/require-admin";

const textFields = [
  "businessName", "ownerName", "phone", "whatsapp", "email", "addressLine1",
  "addressLine2", "city", "region", "postalCode", "country", "businessHours",
  "serviceArea", "mapUrl", "tagline", "aboutText", "websiteUrl", "instagramUrl",
  "facebookUrl", "pinterestUrl", "youtubeUrl",
] as const;

const urlFields = new Set(["mapUrl", "websiteUrl", "instagramUrl", "facebookUrl", "pinterestUrl", "youtubeUrl"]);

function parseSettings(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const data: Record<string, string | null> = {};

  for (const field of textFields) {
    if (!(field in input)) continue;
    const raw = input[field];
    if (raw !== null && typeof raw !== "string") return null;
    const text = typeof raw === "string" ? raw.trim() : "";
    if (text.length > (field === "aboutText" ? 10000 : 500)) return null;
    if (text && urlFields.has(field)) {
      try {
        const url = new URL(text);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
      } catch {
        return null;
      }
    }
    data[field] = text || null;
  }

  return data;
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;
  const settings = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
  return NextResponse.json(settings);
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const data = parseSettings(body);
  if (!data) {
    return NextResponse.json({ error: "Check the entered text and web links" }, { status: 400 });
  }

  const settings = await prisma.siteSettings.upsert({
    where: { id: SETTINGS_ID },
    create: { id: SETTINGS_ID, ...data },
    update: data,
  });
  return NextResponse.json(settings);
}
