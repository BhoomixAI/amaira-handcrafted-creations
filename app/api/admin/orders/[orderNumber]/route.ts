import type { NextRequest } from "next/server";
import { orderNumberParamSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { getAdminOrder } from "@/server/services/admin/orders";

type RouteContext = { params: Promise<{ orderNumber: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { orderNumber } = await context.params;
    return { order: await getAdminOrder(orderNumberParamSchema.parse(orderNumber)) };
  });
}
