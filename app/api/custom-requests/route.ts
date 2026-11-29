import type { NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/server/auth/session";
import { tooManyRequests } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { getRateLimiter } from "@/server/rate-limit";
import { createCustomRequest, getTrackableRequest } from "@/server/services/custom-requests";

const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(15),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  occasion: z.string().trim().max(100).optional(),
  itemType: z.string().trim().max(100).optional(),
  colours: z.string().trim().max(200).optional(),
  budgetPaise: z.number().int().nonnegative().optional(),
  budgetText: z.string().trim().max(100).optional(),
  neededBy: z.coerce.date().optional(),
  quantity: z.number().int().min(1).max(100).default(1),
  description: z.string().trim().min(10).max(2000),
  imageUrls: z.array(z.string().trim().url().max(500)).max(5).optional(),
});

const trackSchema = z.object({
  requestNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^CR-\d{2,}$/, "Enter a valid request number"),
  phone: z.string().trim().min(8).max(15),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, createSchema);
    const ip = getClientIp(request);
    if (!getRateLimiter().allow(`custom:create:${ip}`, 5, 10 * 60 * 1000)) throw tooManyRequests();

    const user = await getSessionUser(request);
    return {
      request: await createCustomRequest({ ...body, userId: user?.id }),
    };
  });
}

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const query = trackSchema.parse({
      requestNumber: request.nextUrl.searchParams.get("requestNumber"),
      phone: request.nextUrl.searchParams.get("phone"),
    });
    const ip = getClientIp(request);
    if (!getRateLimiter().allow(`custom:track:${ip}`, 20, 10 * 60 * 1000)) throw tooManyRequests();

    return { request: await getTrackableRequest(query.requestNumber, query.phone) };
  });
}
