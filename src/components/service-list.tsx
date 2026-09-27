"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

type Item = { id: string; title: string; slug: string; sortOrder: number; isPublished: boolean };

export function ServiceList({ services }: { services: Item[] }) {
  const router = useRouter();

  async function publish(service: Item) {
    const response = await fetch(`/api/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !service.isPublished }),
    });
    if (response.ok) router.refresh();
  }

  async function remove(service: Item) {
    if (!confirm(`Delete “${service.title}”?`)) return;
    const response = await fetch(`/api/services/${service.id}`, { method: "DELETE" });
    if (response.ok) router.refresh();
  }

  if (!services.length) {
    return <p className="border border-dashed border-gold/40 bg-white px-5 py-10 text-muted">No services have been added.</p>;
  }

  return (
    <ul className="divide-y divide-gold/20 border border-gold/30 bg-white">
      {services.map((service) => (
        <li key={service.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="font-serif text-xl text-maroon">{service.title}</p>
            <p className="text-sm text-muted">/{service.slug} · order {service.sortOrder} · {service.isPublished ? "Published" : "Draft"}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs uppercase tracking-[0.14em] text-gold-deep">
            <Link href={`/admin/services/${service.id}`}>Edit</Link>
            <button type="button" onClick={() => publish(service)}>{service.isPublished ? "Unpublish" : "Publish"}</button>
            <button type="button" onClick={() => remove(service)} className="text-maroon">Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
