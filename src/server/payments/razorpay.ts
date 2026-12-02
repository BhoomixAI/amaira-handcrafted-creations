import { createHmac } from "node:crypto";
import { constantTimeEqual } from "../auth/secrets";
import { getEnv } from "../env";
import { internalError } from "../http/errors";

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

export function verifyRazorpaySignature(
  body: string,
  signature: string | undefined,
  secret: string,
): boolean {
  if (!signature) return false;
  return constantTimeEqual(sign(body, secret), signature);
}

export async function createRazorpayOrder(
  amountPaise: number,
  receipt: string,
): Promise<{ id: string; amount: number; currency: string }> {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw internalError("Online payments are not configured");
  }

  const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: receipt.slice(0, 40),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw internalError("Payment provider rejected the request");
  const data = (await response.json()) as { id?: string; amount?: number; currency?: string };
  if (!data.id || data.amount !== amountPaise || data.currency !== "INR") {
    throw internalError("Payment provider returned an invalid order");
  }
  return { id: data.id, amount: data.amount, currency: data.currency };
}

export async function createRazorpayRefund(
  razorpayPaymentId: string,
  amountPaise: number,
): Promise<{ id: string; status: string; amount: number }> {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw internalError("Online payments are not configured");
  }

  const auth = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}/refund`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount: amountPaise }),
      signal: AbortSignal.timeout(10_000),
    },
  );

  if (!response.ok) throw internalError("Refund provider rejected the request");
  const data = (await response.json()) as { id?: string; status?: string; amount?: number };
  if (!data.id || typeof data.amount !== "number") {
    throw internalError("Refund provider returned an invalid response");
  }
  return { id: data.id, status: data.status ?? "pending", amount: data.amount };
}
