import type { NextRequest } from "next/server";
import { z } from "zod";
import { getEnv } from "@/server/env";
import { tooManyRequests, unauthorized } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { verifyRazorpaySignature } from "@/server/payments/razorpay";
import { getRateLimiter } from "@/server/rate-limit";
import { markPaymentPaid, requireRazorpayConfigured } from "@/server/services/orders";

const schema = z.object({
  orderId: z.string().trim().min(1).max(100),
  paymentId: z.string().trim().min(1).max(100),
  signature: z.string().trim().length(64),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    requireRazorpayConfigured();
    const ip = getClientIp(request);
    if (!getRateLimiter().allow(`payment:verify:${ip}`, 20, 10 * 60 * 1000)) {
      throw tooManyRequests();
    }

    const secret = getEnv().RAZORPAY_KEY_SECRET!;
    const valid = verifyRazorpaySignature(
      `${body.orderId}|${body.paymentId}`,
      body.signature,
      secret,
    );
    if (!valid) throw unauthorized("Invalid payment signature");

    await markPaymentPaid({
      razorpayOrderId: body.orderId,
      razorpayPaymentId: body.paymentId,
      signature: body.signature,
    });
    return { verified: true };
  });
}
