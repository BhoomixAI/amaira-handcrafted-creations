import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { clearCartCookie, getSessionUser } from "@/server/auth/session";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { tooManyRequests } from "@/server/http/errors";
import { getRateLimiter } from "@/server/rate-limit";
import { resolveCart } from "@/server/services/cart";
import { createOrder } from "@/server/services/orders";

const schema = z.object({
  customerName: z.string().trim().min(2).max(100),
  customerPhone: z.string().trim().min(8).max(15),
  customerEmail: z.string().trim().toLowerCase().email().max(200).optional(),
  address: z.object({
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    landmark: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  }),
  deliveryMethod: z.enum(["STANDARD", "PORTER_SAME_DAY"]),
  deliveryPreference: z.string().trim().max(100).optional(),
  deliveryNotes: z.string().trim().max(500).optional(),
  specialInstructions: z.string().trim().max(1000).optional(),
  referenceImageUrl: z.string().trim().url().max(500).optional(),
  paymentMethod: z.enum(["RAZORPAY", "COD"]),
  couponCode: z.string().trim().min(3).max(30).optional(),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const ip = getClientIp(request);
    const user = await getSessionUser(request);

    if (!getRateLimiter().allow(`checkout:ip:${ip}`, 10, 10 * 60 * 1000)) throw tooManyRequests();
    if (user && !getRateLimiter().allow(`checkout:user:${user.id}`, 10, 10 * 60 * 1000)) {
      throw tooManyRequests();
    }

    const identity = await resolveCart(request);
    const result = await createOrder({
      cartId: identity.cartId,
      userId: user?.id,
      ...body,
    });

    const response = NextResponse.json(result);
    clearCartCookie(response);
    return response;
  });
}
