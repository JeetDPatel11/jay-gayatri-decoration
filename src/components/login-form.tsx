"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: form.get("username"),
        password: form.get("password"),
      }),
    });

    if (!response.ok) {
      setError("Invalid username or password");
      setSaving(false);
      return;
    }

    router.push(params.get("from") || "/admin");
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <label className="block text-sm">
        Username
        <input
          name="username"
          required
          autoComplete="username"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full border border-gold/30 bg-ivory px-3 py-2"
        />
      </label>
      {error ? <p className="text-sm text-maroon">{error}</p> : null}
      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-full bg-maroon py-3 text-sm uppercase tracking-[0.16em] text-ivory disabled:opacity-60"
      >
        {saving ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
