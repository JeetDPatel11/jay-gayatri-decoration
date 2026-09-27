import { formatBusinessAddress, getSiteSettings, phoneHref, whatsappHref } from "@/lib/site-settings";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const address = formatBusinessAddress(settings);
  const phoneLink = phoneHref(settings?.phone);
  const whatsappLink = whatsappHref(settings?.whatsapp);
  const socials = [["Instagram", settings?.instagramUrl], ["Facebook", settings?.facebookUrl]] as const;
  return <div className="mx-auto max-w-6xl px-4 py-16"><p className="text-xs uppercase tracking-[0.3em] text-gold-deep">Get in touch</p><h1 className="mt-2 font-serif text-5xl text-maroon">Contact</h1><div className="mt-10 grid gap-6 sm:grid-cols-2"><div className="space-y-3 border border-gold/30 bg-white px-6 py-8"><h2 className="font-serif text-3xl text-maroon">Business details</h2>{settings?.ownerName ? <p>{settings.ownerName}</p> : null}{address ? <p className="whitespace-pre-line">{address}</p> : null}{settings?.businessHours ? <p>{settings.businessHours}</p> : null}{settings?.serviceArea ? <p>Serving {settings.serviceArea}</p> : null}{settings?.mapUrl ? <a className="block text-maroon underline" href={settings.mapUrl} target="_blank" rel="noreferrer">View location</a> : null}</div><div className="space-y-3 border border-gold/30 bg-white px-6 py-8"><h2 className="font-serif text-3xl text-maroon">Contact</h2>{phoneLink ? <a className="block hover:text-maroon" href={phoneLink}>{settings?.phone}</a> : null}{settings?.email ? <a className="block hover:text-maroon" href={`mailto:${settings.email}`}>{settings.email}</a> : null}{whatsappLink ? <a className="block hover:text-maroon" href={whatsappLink} target="_blank" rel="noreferrer">WhatsApp</a> : null}{socials.filter(([, url]) => url).map(([label, url]) => <a key={label} className="block hover:text-maroon" href={url!} target="_blank" rel="noreferrer">{label}</a>)}</div></div></div>;
}
