import type { NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/server/auth/session";
import { forbidden, tooManyRequests } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { getRateLimiter } from "@/server/rate-limit";
import { createUploadSignature } from "@/server/cloudinary";

const schema = z.object({
  folder: z.enum(["products", "custom-requests"]),
  format: z.enum(["jpg", "png", "webp"]),
  size: z
    .number()
    .int()
    .nonnegative()
    .max(5 * 1024 * 1024),
  publicId: z.string().trim().min(1).max(120).optional(),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const user = await getSessionUser(request);
    if (body.folder === "products" && user?.role !== "ADMIN") {
      throw forbidden("Admin access required");
    }

    const ip = getClientIp(request);
    if (!getRateLimiter().allow(`upload:ip:${ip}`, 20, 10 * 60 * 1000)) throw tooManyRequests();
    if (user && !getRateLimiter().allow(`upload:user:${user.id}`, 30, 10 * 60 * 1000)) {
      throw tooManyRequests();
    }

    return createUploadSignature(body.folder, body.format, body.size, body.publicId);
  });
}
