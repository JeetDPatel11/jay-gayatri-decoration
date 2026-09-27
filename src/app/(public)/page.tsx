import Link from "next/link";
import { FolderCard } from "@/components/folder-card";
import { getFolders } from "@/lib/folders";
import { getPublishedServices } from "@/lib/services";
import { businessName, getSiteSettings } from "@/lib/site-settings";

export default async function HomePage() {
  const [folders, services, settings] = await Promise.all([getFolders(), getPublishedServices(), getSiteSettings()]);
  const featured = folders.filter((folder) => folder.coverUrl).slice(0, 6);
  const preview = featured.length > 0 ? featured : folders.slice(0, 4);
  const name = businessName(settings?.businessName);

  return <>
    <section className="relative overflow-hidden border-b border-gold/20 bg-[radial-gradient(circle_at_top,_#fffaf3,_#f7f1e8_55%,_#efe4d4)]">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        {settings?.city || settings?.serviceArea ? <p className="text-xs uppercase tracking-[0.35em] text-gold-deep">{[settings.city, settings.serviceArea].filter(Boolean).join(" · ")}</p> : null}
        {settings?.tagline || name ? <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight text-maroon sm:text-7xl">{settings?.tagline || name}</h1> : null}
        {settings?.aboutText ? <p className="mt-6 max-w-xl text-lg text-muted">{settings.aboutText}</p> : null}
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/gallery" className="rounded-full bg-maroon px-6 py-3 text-sm uppercase tracking-[0.16em] text-ivory hover:bg-maroon-deep">View gallery</Link><Link href="/enquiry" className="rounded-full border border-gold px-6 py-3 text-sm uppercase tracking-[0.16em] text-maroon hover:bg-gold/10">Send an enquiry</Link></div>
      </div>
    </section>
    {settings?.aboutText ? <section className="mx-auto max-w-6xl px-4 py-16"><div className="max-w-2xl"><p className="text-xs uppercase tracking-[0.3em] text-gold-deep">About</p><h2 className="mt-2 font-serif text-4xl text-maroon">{name}</h2><p className="mt-4 whitespace-pre-line text-muted">{settings.aboutText}</p><Link href="/about" className="mt-4 inline-block text-sm uppercase tracking-[0.16em] text-gold-deep">About us</Link></div></section> : null}
    <section className="mx-auto max-w-6xl px-4 pb-16"><div className="mb-8 flex items-end justify-between gap-4"><h2 className="font-serif text-4xl text-maroon">Featured work</h2><Link href="/gallery" className="text-sm uppercase tracking-[0.16em] text-gold-deep">All folders</Link></div>{preview.length === 0 ? <p className="rounded-sm border border-dashed border-gold/40 bg-white px-6 py-12 text-muted">Gallery content will appear here when it is published.</p> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{preview.map((folder) => <FolderCard key={folder.id} folder={folder} />)}</div>}</section>
    {services.length ? <section className="border-y border-gold/20 bg-white/60"><div className="mx-auto max-w-6xl px-4 py-16"><h2 className="font-serif text-4xl text-maroon">Services</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0, 6).map((service) => <article key={service.id} className="border border-gold/25 bg-ivory px-5 py-6"><h3 className="font-serif text-2xl text-maroon">{service.title}</h3>{service.summary ? <p className="mt-2 text-sm text-muted">{service.summary}</p> : null}</article>)}</div><Link href="/services" className="mt-8 inline-block text-sm uppercase tracking-[0.16em] text-gold-deep">See all services</Link></div></section> : null}
    <section className="mx-auto max-w-6xl px-4 py-20 text-center"><h2 className="font-serif text-4xl text-maroon">Make an enquiry</h2><Link href="/enquiry" className="mt-8 inline-block rounded-full bg-maroon px-8 py-3 text-sm uppercase tracking-[0.16em] text-ivory hover:bg-maroon-deep">Send an enquiry</Link></section>
  </>;
}
