"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  message: string;
  createdAt: string;
  read: boolean;
};

function formatIndiaDateTime(value: string) {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return "";

  // India Standard Time is UTC+05:30 and does not observe daylight saving time.
  const date = new Date(timestamp + 330 * 60 * 1000);
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();
  const hours = date.getUTCHours();
  const hour = hours % 12 || 12;
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const period = hours < 12 ? "AM" : "PM";

  return `${day}/${month}/${year}, ${hour}:${minutes} ${period}`;
}

export function EnquiryInbox({ enquiries }: { enquiries: Enquiry[] }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  async function toggleRead(id: string, read: boolean) {
    await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    router.refresh();
  }

  async function deleteEnquiry(id: string) {
    if (!window.confirm("Are you sure you want to delete this enquiry? This cannot be undone.")) {
      return;
    }

    setDeleteError("");
    setDeletingId(id);
    try {
      const response = await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setDeleteError(payload.error || "Could not delete this enquiry. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setDeleteError("Could not delete this enquiry. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  if (enquiries.length === 0) {
    return (
      <p className="border border-dashed border-gold/40 bg-white px-5 py-10 text-muted">
        No enquiries yet.
      </p>
    );
  }

  return (
    <>
      {deleteError ? <p className="mb-4 text-sm text-red-700" role="alert">{deleteError}</p> : null}
      <ul className="space-y-4">
        {enquiries.map((item) => (
          <li
            key={item.id}
            className={`border bg-white px-5 py-5 ${item.read ? "border-gold/20" : "border-gold"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-serif text-2xl text-maroon">{item.name}</p>
                <p className="text-sm text-muted">
                  {item.eventType}
                  {item.eventDate ? ` · ${item.eventDate}` : ""}
                  {item.venue ? ` · ${item.venue}` : ""}
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => toggleRead(item.id, !item.read)}
                  className="text-xs uppercase tracking-[0.16em] text-gold-deep"
                >
                  {item.read ? "Mark unread" : "Mark read"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteEnquiry(item.id)}
                  disabled={deletingId === item.id}
                  className="text-xs uppercase tracking-[0.16em] text-maroon disabled:opacity-60"
                >
                  {deletingId === item.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm">
              <a href={`tel:${item.phone}`}>{item.phone}</a>
            </p>
            <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{item.message}</p>
            <p className="mt-3 text-xs text-gold-deep">
              {formatIndiaDateTime(item.createdAt)}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
