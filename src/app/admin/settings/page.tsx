import { SiteSettingsForm, type SettingsDraft } from "@/components/site-settings-form";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata = { title: "Business settings" };

const fields = [
  "businessName", "ownerName", "phone", "whatsapp", "email", "addressLine1", "addressLine2",
  "city", "region", "postalCode", "country", "businessHours", "serviceArea", "mapUrl",
  "tagline", "aboutText", "websiteUrl", "instagramUrl", "facebookUrl", "pinterestUrl", "youtubeUrl",
] as const;

export default async function SettingsPage() {
  const settings = await getSiteSettings();
  const initial = Object.fromEntries(fields.map((field) => [field, settings?.[field] ?? ""])) as SettingsDraft;

  return (
    <div>
      <h1 className="font-serif text-4xl text-maroon">Business Settings</h1>
      <p className="mt-1 text-sm text-muted">Only details you enter here will appear on the public website.</p>
      <div className="mt-8"><SiteSettingsForm initial={initial} /></div>
    </div>
  );
}
