import { notFound } from "next/navigation";
import { MediaGrid } from "@/components/media-grid";
import { prisma } from "@/lib/prisma";
import { mediaPublicUrl } from "@/lib/media";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const folder = await prisma.folder.findFirst({ where: { slug, isPublished: true } });
  return { title: folder?.name ?? "Folder" };
}

export default async function AlbumPage({ params }: Props) {
  const { slug } = await params;
  const folder = await prisma.folder.findFirst({
    where: { slug, isPublished: true },
    include: { media: { where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }] } },
  });

  if (!folder) {
    notFound();
  }

  const items = folder.media.map((item) => ({
    id: item.id,
    type: item.type,
    url: mediaPublicUrl(folder.slug, item.filename, item),
    originalName: item.originalName,
    altText: item.altText ?? "",
    caption: item.caption,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-gold-deep">Gallery</p>
      <h1 className="mt-2 font-serif text-5xl text-maroon">{folder.name}</h1>
      {folder.description ? <p className="mt-4 max-w-2xl text-muted">{folder.description}</p> : null}
      <p className="mt-2 text-sm text-gold-deep">
            {folder.media.filter((item) => item.type === "image").length} photos ·{" "}
        {folder.media.filter((item) => item.type === "video").length} videos
      </p>
      <div className="mt-10">
        <MediaGrid items={items} />
      </div>
    </div>
  );
}
