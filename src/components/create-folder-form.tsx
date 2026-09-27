"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function CreateFolderForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await response.json()) as { id?: string; error?: string };
    if (!response.ok) {
      setError(payload.error || "Could not create folder");
      setSaving(false);
      return;
    }
    form.reset();
    if (payload.id) {
      router.push(`/admin/folders/${payload.id}`);
    } else {
      router.refresh();
    }
  }

  return (
    <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={onSubmit}>
      <input
        name="name"
        required
        placeholder="Folder name"
        className="border border-gold/30 bg-ivory px-3 py-2"
      />
      <input
        name="description"
        placeholder="Short description"
        className="border border-gold/30 bg-ivory px-3 py-2"
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-maroon px-5 py-2 text-sm uppercase tracking-[0.14em] text-ivory disabled:opacity-60"
      >
        {saving ? "Saving…" : "Create"}
      </button>
      {error ? <p className="sm:col-span-3 text-sm text-maroon">{error}</p> : null}
    </form>
  );
}
