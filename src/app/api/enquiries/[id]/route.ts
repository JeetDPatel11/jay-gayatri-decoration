import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

type Params = { params: Promise<{ id: string }> };

const CUID_PATTERN = /^c[a-z0-9]{24}$/;

export async function PATCH(request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = (await request.json()) as { read?: boolean };
  const enquiry = await prisma.enquiry.update({
    where: { id },
    data: { read: Boolean(body.read) },
  });
  return NextResponse.json(enquiry);
}

export async function DELETE(_request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  if (!CUID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Invalid enquiry ID" }, { status: 400 });
  }

  try {
    const result = await prisma.enquiry.deleteMany({ where: { id } });
    if (result.count === 0) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete enquiry. Please try again." },
      { status: 500 },
    );
  }
}
