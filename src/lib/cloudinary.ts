import "server-only";

import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES, MAX_UPLOAD_BYTES } from "@/config/site";

const CLOUDINARY_ROOT = "aarohi-decor";
const SIGNATURE_ALGORITHM = "sha1";

export type CloudinaryResourceType = "image" | "video";

type CloudinaryConfig = { cloudName: string; apiKey: string; apiSecret: string };

export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

export function uploadTypeForMime(mimeType: string): CloudinaryResourceType | null {
  if (ALLOWED_IMAGE_TYPES.includes(mimeType)) return "image";
  if (ALLOWED_VIDEO_TYPES.includes(mimeType)) return "video";
  return null;
}

export function allowedFormats(resourceType: CloudinaryResourceType) {
  return resourceType === "image" ? "jpg,jpeg,png,webp,gif" : "mp4,mov,webm,m4v";
}

function signParams(params: Record<string, string | number>, apiSecret: string) {
  const serialized = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash(SIGNATURE_ALGORITHM).update(`${serialized}${apiSecret}`).digest("hex");
}

export function createUploadSignature(folderSlug: string, resourceType: CloudinaryResourceType) {
  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${CLOUDINARY_ROOT}/${folderSlug}/${randomUUID()}`;
  const formats = allowedFormats(resourceType);
  const params = { allowed_formats: formats, public_id: publicId, timestamp };
  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    resourceType,
    publicId,
    timestamp,
    allowedFormats: formats,
    signature: signParams(params, config.apiSecret),
  };
}

export type CloudinaryUploadReceipt = {
  publicId: unknown;
  version: unknown;
  signature: unknown;
  format: unknown;
  resourceType: unknown;
  bytes: unknown;
  originalName: unknown;
  mimeType: unknown;
};

export async function verifyUploadReceipt(receipt: CloudinaryUploadReceipt, folderSlug: string) {
  const config = getCloudinaryConfig();
  if (!config || typeof receipt.publicId !== "string" || typeof receipt.signature !== "string") return null;
  if (!Number.isInteger(receipt.version) || typeof receipt.format !== "string") return null;
  if (typeof receipt.originalName !== "string" || typeof receipt.mimeType !== "string") return null;
  if (receipt.originalName.length > 255) return null;

  const resourceType = uploadTypeForMime(receipt.mimeType);
  if (!resourceType || receipt.resourceType !== resourceType) return null;
  const formats = allowedFormats(resourceType).split(",");
  if (!formats.includes(receipt.format.toLowerCase())) return null;

  const expectedPrefix = `${CLOUDINARY_ROOT}/${folderSlug}/`;
  if (!receipt.publicId.startsWith(expectedPrefix) || !/^aarohi-decor\/[a-z0-9-]+\/[0-9a-f-]{36}$/.test(receipt.publicId)) return null;

  const expected = createHash(SIGNATURE_ALGORITHM)
    .update(`public_id=${receipt.publicId}&version=${receipt.version}${config.apiSecret}`)
    .digest();
  const supplied = Buffer.from(receipt.signature, "hex");
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;

  const publicIdPath = receipt.publicId.split("/").map(encodeURIComponent).join("/");
  const assetResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources/${resourceType}/upload/${publicIdPath}`,
    {
      headers: { Authorization: `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString("base64")}` },
      cache: "no-store",
    },
  );
  if (!assetResponse.ok) throw new Error("Cloudinary could not verify the uploaded asset");
  const asset = await assetResponse.json() as { public_id?: unknown; resource_type?: unknown; format?: unknown; bytes?: unknown; version?: unknown };
  if (
    asset.public_id !== receipt.publicId || asset.resource_type !== resourceType ||
    asset.format !== receipt.format || asset.version !== receipt.version ||
    typeof asset.bytes !== "number" || asset.bytes < 1
  ) return null;
  if (asset.bytes > MAX_UPLOAD_BYTES) {
    await deleteCloudinaryAsset(resourceType, receipt.publicId);
    return null;
  }

  const version = Number(receipt.version);
  const secureUrl = `https://res.cloudinary.com/${config.cloudName}/${resourceType}/upload/v${version}/${receipt.publicId}.${receipt.format.toLowerCase()}`;
  const safeName = receipt.originalName.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!safeName) return null;
  return { resourceType, publicId: receipt.publicId, secureUrl, originalName: safeName, mimeType: receipt.mimeType };
}

export async function deleteCloudinaryAsset(resourceType: string, publicId: string) {
  const config = getCloudinaryConfig();
  if (!config) throw new Error("Cloudinary storage is not configured");
  if (resourceType !== "image" && resourceType !== "video") throw new Error("Unsupported Cloudinary asset type");

  const timestamp = Math.floor(Date.now() / 1000);
  const params = { invalidate: "true", public_id: publicId, timestamp };
  const signature = signParams(params, config.apiSecret);
  const body = new FormData();
  body.set("api_key", config.apiKey);
  body.set("public_id", publicId);
  body.set("timestamp", String(timestamp));
  body.set("invalidate", "true");
  body.set("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/${resourceType}/destroy`, {
    method: "POST",
    body,
    cache: "no-store",
  });
  const result = await response.json().catch(() => null) as { result?: unknown } | null;
  if (!response.ok || (result?.result !== "ok" && result?.result !== "not found")) {
    throw new Error("Cloudinary could not delete the asset");
  }
}
