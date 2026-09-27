import Link from "next/link";
import { getPublishedServices } from "@/lib/services";

export const metadata = { title: "Services" };

export default async function ServicesPage() {
  const services = await getPublishedServices();
  return <div className="mx-auto max-w-6xl px-4 py-16"><p className="text-xs uppercase tracking-[0.3em] text-gold-deep">Services</p><h1 className="mt-2 font-serif text-5xl text-maroon">Services</h1><div className="mt-10 grid gap-5 sm:grid-cols-2">{services.map((service) => <article key={service.id} className="border border-gold/30 bg-white px-6 py-8">{service.imageUrl ? <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={service.imageUrl} alt="" className="mb-5 h-56 w-full object-cover" />
      </> : null}<h2 className="font-serif text-3xl text-maroon">{service.title}</h2>{service.summary ? <p className="mt-3 text-muted">{service.summary}</p> : null}{service.description ? <p className="mt-3 whitespace-pre-line text-muted">{service.description}</p> : null}</article>)}</div>{services.length === 0 ? <p className="mt-8 border border-dashed border-gold/40 bg-white px-6 py-12 text-muted">Services will appear here when they are published.</p> : null}<Link href="/enquiry" className="mt-10 inline-block rounded-full bg-maroon px-6 py-3 text-sm uppercase tracking-[0.16em] text-ivory">Send an enquiry</Link></div>;
}
