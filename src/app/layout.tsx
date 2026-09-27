import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { prisma } from "@/lib/prisma";
import { businessName, getSiteSettings } from "@/lib/site-settings";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    prisma.service.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { title: true },
    }),
  ]);
  const name = businessName(settings?.businessName);
  const categories = services.map(({ title }) => title.replace(/\s+decoration$/i, "").toLowerCase());
  const categoryList = categories.length > 1
    ? `${categories.slice(0, -1).join(", ")}, ${categories.at(-1)}`
    : categories[0];
  const locality = settings?.addressLine1?.split(",").at(-1)?.trim() || settings?.city;
  const description = name && categoryList
    ? `${name} provides ${categoryList}, and other event decoration services${locality ? ` in ${locality}` : ""}${settings?.serviceArea ? ` and across ${settings.serviceArea}` : ""}.`
    : settings?.tagline || undefined;
  return {
    title: name ? { default: name, template: `%s · ${name}` } : { default: "Home", template: "%s" },
    ...(description ? {
      description,
      openGraph: { title: name || undefined, description, siteName: name || undefined, type: "website" },
    } : {}),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-ink">{children}</body>
    </html>
  );
}
