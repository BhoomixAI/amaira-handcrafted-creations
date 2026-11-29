import type { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/server/auth/session";
import { withErrorHandling } from "@/server/http/route";
import { getOwnedOrder } from "@/server/services/orders";

type RouteContext = { params: Promise<{ orderNumber: string }> };

const orderNumberSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^AHC-\d{4,}$/, "Enter a valid order number");

export async function GET(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const { orderNumber } = await context.params;
    return { order: await getOwnedOrder(user.id, orderNumberSchema.parse(orderNumber)) };
  });
}
