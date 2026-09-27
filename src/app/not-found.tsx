import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-5xl text-maroon">Page not found</h1>
      <p className="mt-4 text-muted">That folder or page does not exist.</p>
      <Link href="/" className="mt-8 inline-block text-sm uppercase tracking-[0.16em] text-gold-deep">
        Back home
      </Link>
    </div>
  );
}
