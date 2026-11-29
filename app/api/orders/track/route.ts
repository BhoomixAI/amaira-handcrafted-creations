import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { tooManyRequests } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { withErrorHandling } from "@/server/http/route";
import { getRateLimiter } from "@/server/rate-limit";
import { getTrackableOrder, orderEtag } from "@/server/services/orders";

const schema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^AHC-\d{4,}$/, "Enter a valid order number"),
  phone: z.string().trim().min(8).max(15),
});

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const query = schema.parse({
      orderNumber: request.nextUrl.searchParams.get("orderNumber"),
      phone: request.nextUrl.searchParams.get("phone"),
    });

    const ip = getClientIp(request);
    if (!getRateLimiter().allow(`track:${ip}`, 30, 10 * 60 * 1000)) throw tooManyRequests();

    const order = await getTrackableOrder(query.orderNumber, query.phone);
    const etag = orderEtag({ updatedAt: order.updatedAt as Date });

    if (request.headers.get("if-none-match") === etag) {
      return new NextResponse(null, { status: 304, headers: { ETag: etag } });
    }

    return NextResponse.json(
      { order },
      { headers: { ETag: etag, "Cache-Control": "private, no-store" } },
    );
  });
}
