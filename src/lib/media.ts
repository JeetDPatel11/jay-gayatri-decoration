import { unlink, rm } from "fs/promises";
import path from "path";

export const uploadsRoot = path.join(process.cwd(), "public", "uploads");

export function mediaPublicUrl(
  folderSlug: string,
  filename: string,
  media?: { storageProvider?: string; secureUrl?: string | null },
) {
  if (media?.storageProvider === "cloudinary" && media.secureUrl) return media.secureUrl;
  return `/uploads/${folderSlug}/${filename}`;
}

export function folderDiskPath(folderSlug: string) {
  return path.join(uploadsRoot, folderSlug);
}

export function mediaDiskPath(folderSlug: string, filename: string) {
  return path.join(folderDiskPath(folderSlug), filename);
}

export async function deleteMediaFile(folderSlug: string, filename: string) {
  try {
    await unlink(mediaDiskPath(folderSlug, filename));
  } catch {
    // File may already be gone.
  }
}

export async function deleteFolderFiles(folderSlug: string) {
  await rm(folderDiskPath(folderSlug), { recursive: true, force: true });
}
