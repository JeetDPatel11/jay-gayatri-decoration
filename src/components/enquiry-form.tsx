"use client";

import { FormEvent, useState } from "react";
import { eventTypes } from "@/config/site";

export function EnquiryForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      setStatus("error");
      setMessage(payload.error || "Could not send enquiry");
      return;
    }

    form.reset();
    setStatus("done");
    setMessage("Thank you. We have received your enquiry.");
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="block text-sm">
        Name
        <input
          required
          name="name"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
        />
      </label>
      <label className="block text-sm">
        Phone
        <input
          required
          name="phone"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
        />
      </label>
      <label className="block text-sm">
        Event type
        <select
          required
          name="eventType"
          defaultValue="Wedding"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
        >
          {eventTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Event date
        <input
          type="date"
          name="eventDate"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
        />
      </label>
      <label className="block text-sm">
        Venue
        <input
          name="venue"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
        />
      </label>
      <label className="block text-sm">
        Message
        <textarea
          required
          name="message"
          rows={5}
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2 outline-none focus:border-gold"
        />
      </label>
      <button
        type="submit"
        disabled={status === "saving"}
        className="rounded-full bg-maroon px-6 py-3 text-sm uppercase tracking-[0.16em] text-ivory disabled:opacity-60"
      >
        {status === "saving" ? "Sending…" : "Send enquiry"}
      </button>
      {message ? (
        <p className={status === "error" ? "text-sm text-maroon" : "text-sm text-muted"}>{message}</p>
      ) : null}
    </form>
  );
}
