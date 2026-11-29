import type { NextRequest } from "next/server";
import { orderNumberParamSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { markCodPaid } from "@/server/services/admin/orders";

type RouteContext = { params: Promise<{ orderNumber: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { orderNumber } = await context.params;
    return { order: await markCodPaid(orderNumberParamSchema.parse(orderNumber)) };
  });
}
