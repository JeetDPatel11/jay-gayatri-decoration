"use client";

import { useEffect, useState } from "react";

export type GalleryItem = {
  id: string;
  type: string;
  url: string;
  originalName: string;
  altText?: string;
  caption?: string | null;
};

export function MediaGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (active === null) return;
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") setActive((current) => (current === null ? current : (current + 1) % items.length));
      if (event.key === "ArrowLeft") {
        setActive((current) =>
          current === null ? current : (current - 1 + items.length) % items.length,
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, items.length]);

  if (items.length === 0) {
    return (
      <p className="rounded-sm border border-dashed border-gold/50 bg-white px-6 py-16 text-center text-muted">
        This folder is empty. Upload photos and videos from the admin panel.
      </p>
    );
  }

  const current = active === null ? null : items[active];

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="mb-4 block w-full overflow-hidden rounded-sm border border-gold/20 bg-white text-left"
            onClick={() => setActive(index)}
          >
            {item.type === "video" ? (
              <video src={item.url} className="w-full" muted playsInline />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.url} alt={item.altText || ""} className="w-full" />
            )}
          </button>
        ))}
      </div>

      {current ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4"
          onClick={() => setActive(null)}
        >
          <div className="max-h-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            {current.type === "video" ? (
              <video src={current.url} className="max-h-[80vh] w-full" controls autoPlay />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.url}
                alt={current.altText || ""}
                className="max-h-[80vh] w-full object-contain"
              />
            )}
            {current.caption ? <p className="mt-3 text-center text-sm text-ivory/80">{current.caption}</p> : null}
            <button
              type="button"
              className="mx-auto mt-4 block text-xs uppercase tracking-[0.2em] text-gold"
              onClick={() => setActive(null)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
