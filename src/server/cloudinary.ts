import { createHash, randomUUID } from "node:crypto";
import { getEnv } from "./env";
import { internalError, validationError } from "./http/errors";

export type UploadFolder = "products" | "custom-requests";

const ALLOWED_FOLDERS: UploadFolder[] = ["products", "custom-requests"];

function requireConfig(): { cloudName: string; apiKey: string; apiSecret: string } {
  const env = getEnv();
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw internalError("Cloudinary is not configured");
  }
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  };
}

export function buildCloudinarySignature(
  params: Record<string, string | number>,
  apiSecret: string,
): string {
  const toSign = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(`${toSign}${apiSecret}`).digest("hex");
}

export function createUploadSignature(
  rawFolder: string,
  rawFormat?: string,
  rawSize?: number,
  rawPublicId?: string,
) {
  if (!ALLOWED_FOLDERS.includes(rawFolder as UploadFolder)) {
    throw validationError("Invalid upload folder");
  }
  const folder = rawFolder as UploadFolder;
  const config = requireConfig();
  const suffix = rawPublicId?.trim() || randomUUID();
  if (!/^[a-zA-Z0-9/_-]{1,120}$/.test(suffix)) throw validationError("Invalid public ID");

  const format = rawFormat ?? "jpg";
  const allowedFormats = ["jpg", "png", "webp"];
  if (!allowedFormats.includes(format)) {
    throw validationError("Invalid format. Allowed: jpg, png, webp");
  }

  const maxSize = rawSize ?? 5 * 1024 * 1024;
  if (maxSize > 5 * 1024 * 1024) {
    throw validationError("File size must not exceed 5MB");
  }

  const publicId = `amaira/${folder}/${suffix}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: `amaira/${folder}`, public_id: publicId, timestamp, format };
  const signature = buildCloudinarySignature(params, config.apiSecret);

  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    folder: params.folder,
    publicId,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    format,
    maxSize,
  };
}

export function isCloudinaryUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}
