"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") {
    return (
      <Link href="/" className="text-sm uppercase tracking-[0.16em] text-muted">
        View site
      </Link>
    );
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <nav className="flex flex-wrap items-center gap-4 text-sm uppercase tracking-[0.16em] text-muted">
      <Link href="/admin" className="hover:text-maroon">Overview</Link>
      <Link href="/admin/settings" className="hover:text-maroon">Settings</Link>
      <Link href="/admin/services" className="hover:text-maroon">Services</Link>
      <Link href="/admin/gallery" className="hover:text-maroon">Gallery</Link>
      <Link href="/admin/enquiries" className="hover:text-maroon">
        Enquiries
      </Link>
      <Link href="/" className="hover:text-maroon">
        View site
      </Link>
      <button type="button" onClick={logout} className="hover:text-maroon">
        Log out
      </button>
    </nav>
  );
}
