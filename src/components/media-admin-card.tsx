"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export type ManagedMedia = {
  id: string;
  type: string;
  originalName: string;
  url: string;
  caption: string | null;
  altText: string | null;
  sortOrder: number;
  isPublished: boolean;
  isFeatured: boolean;
};

export function MediaAdminCard({ media, isCover, onSetCover, onDelete }: {
  media: ManagedMedia;
  isCover: boolean;
  onSetCover: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/media/${media.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caption: form.get("caption"),
        altText: form.get("altText"),
        sortOrder: Number(form.get("sortOrder")),
        isPublished: form.get("isPublished") === "on",
        isFeatured: form.get("isFeatured") === "on",
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string };
    setMessage(response.ok ? "Saved." : payload.error || "Could not save media.");
    if (response.ok) router.refresh();
  }

  return (
    <article className="overflow-hidden border border-gold/25 bg-white">
      {media.type === "video" ? (
        <video src={media.url} className="h-48 w-full object-cover" muted controls />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.url} alt={media.altText || ""} className="h-48 w-full object-cover" />
      )}
      <form className="space-y-3 px-3 py-3 text-sm" onSubmit={save}>
        <p className="truncate" title={media.originalName}>{media.originalName}</p>
        <label className="block">Caption<input name="caption" defaultValue={media.caption ?? ""} maxLength={500} className="mt-1 w-full border border-gold/30 bg-ivory px-2 py-1" /></label>
        {media.type === "image" ? <label className="block">Alt text<input name="altText" defaultValue={media.altText ?? ""} maxLength={300} className="mt-1 w-full border border-gold/30 bg-ivory px-2 py-1" /></label> : null}
        <label className="block">Display order<input name="sortOrder" type="number" min="0" step="1" defaultValue={media.sortOrder} className="mt-1 w-full border border-gold/30 bg-ivory px-2 py-1" /></label>
        <label className="flex items-center gap-2"><input type="checkbox" name="isPublished" defaultChecked={media.isPublished} /> Published</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" defaultChecked={media.isFeatured} /> Featured</label>
        {message ? <p className="text-xs text-muted" role="status">{message}</p> : null}
        <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.12em]">
          <button type="submit" className="text-gold-deep">Save</button>
          {media.type === "image" ? <button type="button" onClick={onSetCover} className="text-gold-deep">{isCover ? "Cover" : "Set cover"}</button> : null}
          <button type="button" onClick={onDelete} className="text-maroon">Delete</button>
        </div>
      </form>
    </article>
  );
}
