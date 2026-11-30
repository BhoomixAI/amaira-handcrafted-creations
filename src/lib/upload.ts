import { api } from "./api";

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  publicId: string;
  signature: string;
  uploadUrl: string;
};

export type UploadFolder = "custom-requests" | "products";

export async function uploadImage(file: File, folder: UploadFolder): Promise<string> {
  const signature = await api.post<UploadSignature>("/api/uploads/sign", { folder });

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signature.apiKey);
  body.append("timestamp", String(signature.timestamp));
  body.append("folder", signature.folder);
  body.append("public_id", signature.publicId);
  body.append("signature", signature.signature);

  const response = await fetch(signature.uploadUrl, { method: "POST", body });
  if (!response.ok) throw new Error("Could not upload the image. Please try another file.");

  const result = (await response.json()) as { secure_url?: string };
  if (!result.secure_url) throw new Error("The image upload did not return a URL.");
  return result.secure_url;
}
