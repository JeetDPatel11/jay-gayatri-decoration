import { getSiteSettings } from "@/lib/site-settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const settings = await getSiteSettings();
  return <div className="mx-auto max-w-6xl px-4 py-16"><p className="text-xs uppercase tracking-[0.3em] text-gold-deep">About</p><h1 className="mt-2 font-serif text-5xl text-maroon">{settings?.businessName?.trim() || "About"}</h1>{settings?.aboutText ? <p className="mt-6 max-w-3xl whitespace-pre-line leading-relaxed text-muted">{settings.aboutText}</p> : null}</div>;
}
