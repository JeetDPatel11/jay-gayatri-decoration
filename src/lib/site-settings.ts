import { cache } from "react";
import type { SiteSettings } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const SETTINGS_ID = "singleton";

export const getSiteSettings = cache(async () =>
  prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } }),
);

export const businessName = (value?: string | null) => value?.trim() || "";

type AddressSettings = Pick<
  SiteSettings,
  "addressLine1" | "addressLine2" | "city" | "region" | "postalCode" | "country"
>;

export function formatBusinessAddress(settings?: AddressSettings | null) {
  if (!settings) return "";

  const streetLines = [settings.addressLine1, settings.addressLine2].filter(Boolean);
  const locality = [settings.city, settings.region].filter(Boolean).join(", ");
  const localityLine = [locality, settings.postalCode].filter(Boolean).join(" - ");
  const finalLine = [localityLine, settings.country].filter(Boolean).join(", ");

  return [...streetLines, finalLine].filter(Boolean).join("\n");
}

function internationalPhone(number?: string | null) {
  if (!number) return "";

  const trimmed = number.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

export function phoneHref(number?: string | null) {
  const normalized = internationalPhone(number);
  return normalized ? `tel:${normalized}` : "";
}

export function whatsappHref(number?: string | null) {
  const normalized = internationalPhone(number).replace(/\D/g, "");
  return normalized ? `https://wa.me/${normalized}` : "";
}
