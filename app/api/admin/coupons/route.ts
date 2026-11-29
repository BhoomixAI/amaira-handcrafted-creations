import type { NextRequest } from "next/server";
import { couponSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { createCoupon, listCoupons } from "@/server/services/admin/coupons";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => ({ coupons: await listCoupons() }));
}

export async function POST(request: NextRequest) {
  return withAdmin(request, async () => {
    const body = await parseJson(request, couponSchema);
    return { coupon: await createCoupon(body) };
  });
}
