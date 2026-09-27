"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { MAX_UPLOAD_BYTES } from "@/config/site";
import { MediaAdminCard } from "@/components/media-admin-card";

const CLOUDINARY_CHUNK_BYTES = 20 * 1024 * 1024;

type Media = {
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

type Folder = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isPublished: boolean;
  coverMediaId: string | null;
  media: Media[];
};

export function FolderManager({ folder }: { folder: Folder }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/folders/${folder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description"),
        sortOrder: Number(form.get("sortOrder")),
        isPublished: form.get("isPublished") === "on",
      }),
    });
    setMessage(response.ok ? "Folder details saved." : "Could not save details.");
    router.refresh();
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = Array.from(new FormData(form).getAll("files")).filter((value): value is File => value instanceof File && value.size > 0);
    if (files.length === 0) {
      setMessage("Choose at least one image or video.");
      return;
    }
    let uploaded = 0;
    const errors: string[] = [];
    for (const file of files) {
      try {
        if (file.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name} is larger than ${maxMb}MB.`);
        const signingResponse = await fetch("/api/media/signature", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ folderId: folder.id, mimeType: file.type, size: file.size }),
        });
        const signed = await signingResponse.json() as {
          error?: string;
          cloudName: string;
          apiKey: string;
          resourceType: "image" | "video";
          publicId: string;
          timestamp: number;
          allowedFormats: string;
          signature: string;
        };
        if (!signingResponse.ok) throw new Error(signed.error || "Could not authorize upload.");

        const chunked = file.size > CLOUDINARY_CHUNK_BYTES;
        const chunkCount = chunked ? Math.ceil(file.size / CLOUDINARY_CHUNK_BYTES) : 1;
        const uniqueUploadId = `${signed.publicId.split("/").at(-1)}-${Date.now()}`;
        let receipt: Record<string, unknown> | null = null;
        const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/${signed.resourceType}/upload`;
        for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex += 1) {
          const start = chunkIndex * CLOUDINARY_CHUNK_BYTES;
          const end = Math.min(start + CLOUDINARY_CHUNK_BYTES, file.size);
          const data = new FormData();
          data.set("file", file.slice(start, end), file.name);
          data.set("api_key", signed.apiKey);
          data.set("timestamp", String(signed.timestamp));
          data.set("public_id", signed.publicId);
          data.set("allowed_formats", signed.allowedFormats);
          data.set("signature", signed.signature);
          const response = await fetch(uploadUrl, {
            method: "POST",
            body: data,
            ...(chunked ? { headers: {
              "X-Unique-Upload-Id": uniqueUploadId,
              "Content-Range": `bytes ${start}-${end - 1}/${file.size}`,
            } } : {}),
          });
          const cloudResponse = await response.json() as Record<string, unknown> & { error?: { message?: string } };
          if (!response.ok) throw new Error(cloudResponse.error?.message || "Cloudinary upload failed.");
          if (chunkIndex === chunkCount - 1) receipt = cloudResponse;
        }
        if (!receipt) throw new Error("Cloudinary did not return an upload receipt.");

        const saveResponse = await fetch(`/api/folders/${folder.id}/media`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId: receipt.public_id,
            version: receipt.version,
            signature: receipt.signature,
            format: receipt.format,
            resourceType: receipt.resource_type,
            bytes: receipt.bytes,
            originalName: file.name,
            mimeType: file.type,
          }),
        });
        const saved = await saveResponse.json() as { error?: string };
        if (!saveResponse.ok) throw new Error(saved.error || "Could not save uploaded media.");
        uploaded += 1;
      } catch (error) {
        errors.push(error instanceof Error ? error.message : `${file.name}: upload failed.`);
      }
    }
    setMessage(`Uploaded ${uploaded} of ${files.length} file(s).${errors.length ? ` ${errors.join(" ")}` : ""}`);
    form.reset();
    router.refresh();
  }

  async function setCover(id: string) {
    await fetch(`/api/folders/${folder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverMediaId: id }),
    });
    router.refresh();
  }

  async function removeMedia(id: string) {
    if (!confirm("Delete this file?")) return;
    const response = await fetch(`/api/media/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({})) as { error?: string };
      setMessage(result.error || "Could not delete this media file.");
      return;
    }
    setMessage("Media deleted.");
    router.refresh();
  }

  async function removeFolder() {
    if (!confirm("Delete this folder and all of its files?")) return;
    const response = await fetch(`/api/folders/${folder.id}`, { method: "DELETE" });
    if (!response.ok) {
      const result = await response.json().catch(() => ({})) as { error?: string };
      setMessage(result.error || "Could not delete this category.");
      return;
    }
    router.push("/admin/gallery");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-maroon">{folder.name}</h1>
          <p className="text-sm text-muted">Public URL: /gallery/{folder.slug}</p>
        </div>
        <button type="button" onClick={removeFolder} className="text-sm text-maroon underline">
          Delete folder
        </button>
      </div>

      <form className="space-y-3 border border-gold/30 bg-white px-5 py-6" onSubmit={saveDetails}>
        <label className="block text-sm">
          Name
          <input
            name="name"
            defaultValue={folder.name}
            className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
          />
        </label>
        <label className="block text-sm">Order<input name="sortOrder" type="number" min="0" defaultValue={folder.sortOrder} className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2" /></label>
        <label className="flex items-center gap-2 text-sm"><input name="isPublished" type="checkbox" defaultChecked={folder.isPublished} />Published on public gallery</label>
        <label className="block text-sm">
          Description
          <textarea
            name="description"
            defaultValue={folder.description}
            rows={3}
            className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
          />
        </label>
        <button type="submit" className="rounded-full bg-maroon px-5 py-2 text-sm uppercase tracking-[0.14em] text-ivory">
          Save details
        </button>
      </form>

      <form className="border border-gold/30 bg-white px-5 py-6" onSubmit={upload}>
        <h2 className="font-serif text-2xl text-maroon">Upload images and videos</h2>
        <p className="mt-1 text-sm text-muted">
          JPG, PNG, WebP, GIF, MP4, MOV, or WebM. Max {maxMb}MB per file. You can select multiple files.
        </p>
        <input
          name="files"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm,video/x-m4v"
          className="mt-4 block w-full text-sm"
        />
        <button
          type="submit"
          className="mt-4 rounded-full bg-maroon px-5 py-2 text-sm uppercase tracking-[0.14em] text-ivory"
        >
          Upload
        </button>
      </form>

      {message ? <p className="text-sm text-muted">{message}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{folder.media.map((item) => <MediaAdminCard key={item.id} media={item} isCover={folder.coverMediaId === item.id} onSetCover={() => setCover(item.id)} onDelete={() => removeMedia(item.id)} />)}</div>
    </div>
  );
}
