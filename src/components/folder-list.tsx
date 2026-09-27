"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type FolderItem = { id: string; name: string; slug: string; sortOrder: number; isPublished: boolean; mediaCount: number };

export function FolderList({ folders }: { folders: FolderItem[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function update(folder: FolderItem, data: { sortOrder?: number; isPublished?: boolean }) {
    const response = await fetch(`/api/folders/${folder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (response.ok) router.refresh();
  }

  async function remove(folder: FolderItem) {
    if (!confirm(`Delete “${folder.name}” and its ${folder.mediaCount} media files?`)) return;
    const response = await fetch(`/api/folders/${folder.id}`, { method: "DELETE" });
    if (response.ok) {
      setError("");
      router.refresh();
    } else {
      const result = await response.json().catch(() => ({})) as { error?: string };
      setError(result.error || "Could not delete this category.");
    }
  }

  if (!folders.length) {
    return <p className="border border-dashed border-gold/40 bg-white px-5 py-10 text-muted">No gallery categories have been created.</p>;
  }

  return (
    <>
    {error ? <p className="mb-3 text-sm text-maroon" role="alert">{error}</p> : null}
    <ul className="divide-y divide-gold/20 border border-gold/30 bg-white">
      {folders.map((folder) => (
        <li key={folder.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="font-serif text-xl text-maroon">{folder.name}</p>
            <p className="text-sm text-muted">{folder.mediaCount} files · /gallery/{folder.slug} · order {folder.sortOrder} · {folder.isPublished ? "Published" : "Draft"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.12em] text-gold-deep">
            <Link href={`/admin/folders/${folder.id}`}>Manage</Link>
            <button type="button" onClick={() => update(folder, { isPublished: !folder.isPublished })}>{folder.isPublished ? "Unpublish" : "Publish"}</button>
            <button type="button" onClick={() => update(folder, { sortOrder: Math.max(0, folder.sortOrder - 1) })}>Up</button>
            <button type="button" onClick={() => update(folder, { sortOrder: folder.sortOrder + 1 })}>Down</button>
            <button type="button" onClick={() => remove(folder)} className="text-maroon">Delete</button>
          </div>
        </li>
      ))}
    </ul>
    </>
  );
}
