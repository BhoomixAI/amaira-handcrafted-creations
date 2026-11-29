import type { NextRequest } from "next/server";
import { z } from "zod";
import { tooManyRequests } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { getRateLimiter } from "@/server/rate-limit";
import { requestCancellation } from "@/server/services/orders";

const schema = z.object({
  phone: z.string().trim().min(8).max(15),
  reason: z.string().trim().min(3).max(500),
});

type RouteContext = { params: Promise<{ orderNumber: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const { orderNumber } = await context.params;
    const parsedOrderNumber = z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^AHC-\d{4,}$/, "Enter a valid order number")
      .parse(orderNumber);
    const body = await parseJson(request, schema);

    const ip = getClientIp(request);
    if (!getRateLimiter().allow(`cancel:${ip}`, 10, 10 * 60 * 1000)) throw tooManyRequests();

    const order = await requestCancellation(parsedOrderNumber, body.phone, body.reason);
    return { order };
  });
}
