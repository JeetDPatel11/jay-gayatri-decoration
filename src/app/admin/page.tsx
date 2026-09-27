import { prisma } from "@/lib/prisma";

import Link from "next/link";

export const metadata = { title: "Admin dashboard" };

export default async function AdminHomePage() {
  const [categories, services, unreadEnquiries, media] = await Promise.all([
    prisma.folder.count(),
    prisma.service.count(),
    prisma.enquiry.count({ where: { read: false } }),
    prisma.media.count(),
  ]);
  const sections = [
    { href: "/admin/settings", title: "Business Settings", detail: "Manage public business information." },
    { href: "/admin/services", title: "Services", detail: `${services} service${services === 1 ? "" : "s"} · manage descriptions and publication.` },
    { href: "/admin/gallery", title: "Gallery", detail: `${categories} categor${categories === 1 ? "y" : "ies"} · ${media} media file${media === 1 ? "" : "s"}.` },
    { href: "/admin/enquiries", title: "Enquiries", detail: `${unreadEnquiries} unread message${unreadEnquiries === 1 ? "" : "s"}.` },
  ];

  return (
    <div>
      <h1 className="font-serif text-4xl text-maroon">Admin dashboard</h1>
      <p className="mt-1 text-sm text-muted">Manage website content and customer enquiries.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="border border-gold/30 bg-white px-5 py-6 hover:border-gold">
            <h2 className="font-serif text-2xl text-maroon">{section.title}</h2>
            <p className="mt-2 text-sm text-muted">{section.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
