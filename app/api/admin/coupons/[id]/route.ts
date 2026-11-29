import type { NextRequest } from "next/server";
import { couponUpdateSchema, idParamSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { deleteCoupon, updateCoupon } from "@/server/services/admin/coupons";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    const body = await parseJson(request, couponUpdateSchema);
    return { coupon: await updateCoupon(idParamSchema.parse(id), body) };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    return await deleteCoupon(idParamSchema.parse(id));
  });
}
