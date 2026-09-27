import Link from "next/link";
import { businessName, getSiteSettings } from "@/lib/site-settings";

const links = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/enquiry", label: "Enquiry" },
];

export async function Header() {
  const settings = await getSiteSettings();
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-ivory/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" aria-label={businessName(settings?.businessName) || "Home"} className="font-serif text-2xl tracking-wide text-maroon">
          {businessName(settings?.businessName)}
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 text-sm uppercase tracking-[0.18em] text-muted">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-maroon">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
