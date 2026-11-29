import type { NextRequest } from "next/server";
import { cancelActionSchema, orderNumberParamSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { approveCancellation, declineCancellation } from "@/server/services/admin/orders";

type RouteContext = { params: Promise<{ orderNumber: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async (admin) => {
    const { orderNumber } = await context.params;
    const parsedOrderNumber = orderNumberParamSchema.parse(orderNumber);
    const body = await parseJson(request, cancelActionSchema);
    const order =
      body.action === "approve"
        ? await approveCancellation(parsedOrderNumber, admin.id)
        : await declineCancellation(parsedOrderNumber, admin.id, body.note);
    return { order };
  });
}
