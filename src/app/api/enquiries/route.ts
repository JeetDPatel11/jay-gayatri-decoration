import { NextResponse } from "next/server";
import { eventTypes } from "@/config/site";
import { allowEnquirySubmission } from "@/lib/enquiry-rate-limit";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

const MAX_BODY_BYTES = 16 * 1024;
const FIELD_LIMITS = {
  name: 120,
  phone: 32,
  eventType: 40,
  eventDate: 10,
  venue: 200,
  message: 3000,
} as const;

type EnquiryInput = {
  name: string;
  phone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  message: string;
  website: string;
};

async function readLimitedJson(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { error: "large" as const };
  }

  if (!request.body) return { error: "invalid" as const };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return { error: "large" as const };
      }
      chunks.push(value);
    }

    const buffer = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
    return { data: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer)) as unknown };
  } catch {
    return { error: "invalid" as const };
  }
}

function isSameSiteBrowserRequest(request: Request) {
  const source = request.headers.get("origin") || request.headers.get("referer");
  if (!source) return process.env.NODE_ENV !== "production";

  try {
    return new URL(source).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function validateInput(value: unknown): EnquiryInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const allowedKeys = new Set([...Object.keys(FIELD_LIMITS), "website"]);
  if (Object.keys(body).some((key) => !allowedKeys.has(key))) return null;

  const fields = ["name", "phone", "eventType", "eventDate", "venue", "message", "website"] as const;
  if (fields.some((field) => body[field] !== undefined && typeof body[field] !== "string")) return null;

  const input: EnquiryInput = {
    name: (body.name as string | undefined)?.trim() ?? "",
    phone: (body.phone as string | undefined)?.trim() ?? "",
    eventType: (body.eventType as string | undefined)?.trim() ?? "",
    eventDate: (body.eventDate as string | undefined)?.trim() ?? "",
    venue: (body.venue as string | undefined)?.trim() ?? "",
    message: (body.message as string | undefined)?.trim() ?? "",
    website: (body.website as string | undefined)?.trim() ?? "",
  };

  if (input.website) return input;
  if (!input.name || !input.phone || !input.eventType || !input.message) return null;
  if (input.name.length > FIELD_LIMITS.name || input.phone.length > FIELD_LIMITS.phone ||
    input.eventType.length > FIELD_LIMITS.eventType || input.eventDate.length > FIELD_LIMITS.eventDate ||
    input.venue.length > FIELD_LIMITS.venue || input.message.length > FIELD_LIMITS.message) return null;
  if (/[\u0000-\u001f\u007f]/.test(input.name) || /[\u0000-\u001f\u007f]/.test(input.phone)) return null;
  const phoneDigits = input.phone.replace(/\D/g, "");
  if (!/^[+\d().\-\s]+$/.test(input.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) return null;
  if (!eventTypes.includes(input.eventType)) return null;
  if (input.eventDate && !isValidDate(input.eventDate)) return null;

  return input;
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(enquiries);
}

export async function POST(request: Request) {
  if (!isSameSiteBrowserRequest(request)) {
    return NextResponse.json(
      { error: "Unable to submit this enquiry." },
      { status: 403 },
    );
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Unable to submit this enquiry." }, { status: 415 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Unable to submit this enquiry." }, { status: 413 });
  }

  try {
    const limit = await allowEnquirySubmission(request.headers);
    if (limit.unavailable) {
      return NextResponse.json({ error: "Enquiries are temporarily unavailable. Please try again later." }, { status: 503 });
    }
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many enquiries. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      );
    }

    const parsed = await readLimitedJson(request);
    if (parsed.error === "large") {
      return NextResponse.json({ error: "Unable to submit this enquiry." }, { status: 413 });
    }
    if (parsed.error) {
      return NextResponse.json({ error: "Unable to submit this enquiry." }, { status: 400 });
    }

    const input = validateInput(parsed.data);
    if (!input) {
      return NextResponse.json({ error: "Please check your enquiry details and try again." }, { status: 400 });
    }
    if (input.website) {
      return NextResponse.json({ error: "Unable to submit this enquiry." }, { status: 400 });
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name: input.name,
        phone: input.phone,
        eventType: input.eventType,
        eventDate: input.eventDate,
        venue: input.venue,
        message: input.message,
      },
    });

    return NextResponse.json({ ok: true, id: enquiry.id });
  } catch {
    return NextResponse.json(
      { error: "Enquiries are temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }
}
