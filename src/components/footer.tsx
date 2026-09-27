import Link from "next/link";
import { businessName, formatBusinessAddress, getSiteSettings, phoneHref, whatsappHref } from "@/lib/site-settings";

export async function Footer() {
  const settings = await getSiteSettings();
  const address = formatBusinessAddress(settings);
  const socials = [
    ["Instagram", settings?.instagramUrl],
    ["Facebook", settings?.facebookUrl],
    ["Pinterest", settings?.pinterestUrl],
    ["YouTube", settings?.youtubeUrl],
  ] as const;
  return (
    <footer className="mt-auto border-t border-gold/30 bg-maroon-deep text-ivory">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-serif text-2xl">{businessName(settings?.businessName)}</p>
          {settings?.tagline ? <p className="mt-2 max-w-sm text-sm text-ivory/80">{settings.tagline}</p> : null}
        </div>
        <div className="text-sm space-y-1">
          {address ? <p className="whitespace-pre-line">{address}</p> : null}
          {settings?.phone ? <a className="block hover:text-gold" href={phoneHref(settings.phone)}>{settings.phone}</a> : null}
          {settings?.whatsapp ? <a className="block hover:text-gold" href={whatsappHref(settings.whatsapp)} target="_blank" rel="noreferrer">WhatsApp</a> : null}
          {settings?.email ? <a className="block hover:text-gold" href={`mailto:${settings.email}`}>{settings.email}</a> : null}
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/gallery" className="hover:text-gold">
            Gallery
          </Link>
          <Link href="/enquiry" className="hover:text-gold">
            Send an enquiry
          </Link>
          {socials.filter(([, url]) => url).map(([label, url]) => <a key={label} href={url!} className="hover:text-gold" target="_blank" rel="noreferrer">{label}</a>)}
        </div>
      </div>
    </footer>
  );
}
