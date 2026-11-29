import type { NextRequest } from "next/server";
import { orderNumberParamSchema, orderStatusUpdateSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { updateOrderStatus } from "@/server/services/admin/orders";

type RouteContext = { params: Promise<{ orderNumber: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async (admin) => {
    const { orderNumber } = await context.params;
    const body = await parseJson(request, orderStatusUpdateSchema);
    return {
      order: await updateOrderStatus(
        orderNumberParamSchema.parse(orderNumber),
        body.status,
        admin.id,
        body.note,
      ),
    };
  });
}
