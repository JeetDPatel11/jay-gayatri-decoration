import Link from "next/link";
import { ServiceList } from "@/components/service-list";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const services = await prisma.service.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-maroon">Services</h1>
          <p className="mt-1 text-sm text-muted">Review drafts before publishing them on the website.</p>
        </div>
        <Link href="/admin/services/new" className="rounded-full bg-maroon px-5 py-2 text-sm uppercase tracking-[0.14em] text-ivory">Add service</Link>
      </div>
      <div className="mt-8"><ServiceList services={services.map(({ id, title, slug, sortOrder, isPublished }) => ({ id, title, slug, sortOrder, isPublished }))} /></div>
    </div>
  );
}
