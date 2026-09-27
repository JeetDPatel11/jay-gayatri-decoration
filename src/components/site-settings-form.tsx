"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export type SettingsDraft = Record<string, string>;

const fields = [
  ["businessName", "Business name"],
  ["ownerName", "Owner or contact name"],
  ["phone", "Phone"],
  ["whatsapp", "WhatsApp number"],
  ["email", "Email"],
  ["addressLine1", "Address line 1"],
  ["addressLine2", "Address line 2"],
  ["city", "City"],
  ["region", "State or region"],
  ["postalCode", "Postal code"],
  ["country", "Country"],
  ["businessHours", "Business hours"],
  ["serviceArea", "Service area"],
  ["mapUrl", "Map link"],
  ["websiteUrl", "Website link"],
  ["instagramUrl", "Instagram URL"],
  ["facebookUrl", "Facebook URL"],
  ["pinterestUrl", "Pinterest URL"],
  ["youtubeUrl", "YouTube URL"],
] as const;

export function SiteSettingsForm({ initial }: { initial: SettingsDraft }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form.entries());
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setSaving(false);
    if (!response.ok) {
      setMessage(payload.error || "Could not save settings.");
      return;
    }
    setMessage("Business settings saved.");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="grid gap-4 border border-gold/30 bg-white px-5 py-6 sm:grid-cols-2">
        {fields.map(([name, label]) => (
          <label key={name} className="block text-sm">
            {label}
            <input
              name={name}
              defaultValue={initial[name] ?? ""}
              className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
            />
          </label>
        ))}
      </div>
      <label className="block border border-gold/30 bg-white px-5 py-5 text-sm">
        Public tagline
        <textarea
          name="tagline"
          defaultValue={initial.tagline ?? ""}
          rows={2}
          maxLength={500}
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
        />
      </label>
      <label className="block border border-gold/30 bg-white px-5 py-5 text-sm">
        About / business description
        <textarea
          name="aboutText"
          defaultValue={initial.aboutText ?? ""}
          rows={8}
          maxLength={10000}
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
        />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-maroon px-6 py-3 text-sm uppercase tracking-[0.16em] text-ivory disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
        {message ? <p className="text-sm text-muted" role="status">{message}</p> : null}
      </div>
    </form>
  );
}
