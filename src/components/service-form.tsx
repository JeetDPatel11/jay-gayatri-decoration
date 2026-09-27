"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export type ServiceDraft = {
  id?: string;
  title: string;
  summary: string;
  description: string;
  imageMediaId: string | null;
  sortOrder: number;
  isPublished: boolean;
};

export type ImageOption = { id: string; label: string };

export function ServiceForm({ service, images }: { service: ServiceDraft; images: ImageOption[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const data = {
      title: form.get("title"),
      summary: form.get("summary"),
      description: form.get("description"),
      imageMediaId: form.get("imageMediaId") || null,
      sortOrder: Number(form.get("sortOrder")),
      isPublished: form.get("isPublished") === "on",
    };
    const response = await fetch(service.id ? `/api/services/${service.id}` : "/api/services", {
      method: service.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; id?: string };
    setSaving(false);
    if (!response.ok) {
      setMessage(payload.error || "Could not save the service.");
      return;
    }
    router.push("/admin/services");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-4 border border-gold/30 bg-white px-5 py-6">
      <label className="block text-sm">
        Title
        <input name="title" required maxLength={160} defaultValue={service.title} className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2" />
      </label>
      <label className="block text-sm">
        Short summary
        <textarea name="summary" rows={2} maxLength={2000} defaultValue={service.summary} className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2" />
      </label>
      <label className="block text-sm">
        Description
        <textarea name="description" rows={6} maxLength={10000} defaultValue={service.description} className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2" />
      </label>
      <label className="block text-sm">
        Image from gallery
        <select name="imageMediaId" defaultValue={service.imageMediaId ?? ""} className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2">
          <option value="">No image selected</option>
          {images.map((image) => <option key={image.id} value={image.id}>{image.label}</option>)}
        </select>
      </label>
      <label className="block text-sm">
        Display order
        <input type="number" min="0" step="1" name="sortOrder" defaultValue={service.sortOrder} className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPublished" defaultChecked={service.isPublished} />
        Published on the public website
      </label>
      {message ? <p className="text-sm text-maroon" role="alert">{message}</p> : null}
      <button type="submit" disabled={saving} className="rounded-full bg-maroon px-6 py-3 text-sm uppercase tracking-[0.16em] text-ivory disabled:opacity-60">
        {saving ? "Saving…" : "Save service"}
      </button>
    </form>
  );
}
