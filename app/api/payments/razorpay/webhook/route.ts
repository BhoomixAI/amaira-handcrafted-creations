import type { NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { getEnv } from "@/server/env";
import { unauthorized, validationError } from "@/server/http/errors";
import { withErrorHandling } from "@/server/http/route";
import { verifyRazorpaySignature } from "@/server/payments/razorpay";
import { prisma } from "@/server/db";
import {
  markPaymentFailed,
  markPaymentPaid,
  requireRazorpayConfigured,
} from "@/server/services/orders";

type WebhookBody = {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string } };
    order?: { entity?: { id?: string } };
  };
};

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    requireRazorpayConfigured();
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? undefined;
    const secret = getEnv().RAZORPAY_WEBHOOK_SECRET!;

    if (!verifyRazorpaySignature(rawBody, signature, secret)) {
      throw unauthorized("Invalid webhook signature");
    }

    let event: WebhookBody;
    try {
      event = JSON.parse(rawBody) as WebhookBody;
    } catch {
      throw validationError("Webhook body must be valid JSON");
    }

    const eventId = request.headers.get("x-razorpay-event-id");
    if (!eventId || eventId.length > 200) throw validationError("Missing webhook event ID");

    const payload = event as Prisma.InputJsonValue;
    try {
      await prisma.webhookEvent.create({
        data: { eventId, eventType: event.event ?? "unknown", payload },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return { received: true, duplicate: true };
      }
      throw error;
    }

    const paymentEntity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;
    const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id;

    if (
      (event.event === "payment.captured" || event.event === "order.paid") &&
      razorpayOrderId &&
      razorpayPaymentId
    ) {
      await markPaymentPaid({ razorpayOrderId, razorpayPaymentId, rawEvent: payload });
    } else if (event.event === "payment.failed" && razorpayOrderId) {
      await markPaymentFailed(razorpayOrderId, payload);
    }

    return { received: true };
  });
}
