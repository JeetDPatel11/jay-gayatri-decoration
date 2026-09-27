import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { businessName, getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-full flex-col bg-ivory">
      <header className="border-b border-gold/30 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-gold-deep">Admin</p>
            <Link href="/admin" className="font-serif text-2xl text-maroon">
              {businessName(settings?.businessName) || "Admin"}
            </Link>
          </div>
          <AdminNav />
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</div>
    </div>
  );
}
