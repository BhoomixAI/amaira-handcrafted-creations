import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import {
  applyCartCookies,
  clearCartCoupon,
  resolveCart,
  setCartCoupon,
} from "@/server/services/cart";

const schema = z.object({
  code: z.string().trim().min(3).max(30),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const identity = await resolveCart(request);
    const user = await getSessionUser(request);
    const coupon = await setCartCoupon(identity.cartId, body.code, user?.id);

    const response = NextResponse.json({ coupon });
    applyCartCookies(response, identity);
    return response;
  });
}

export async function DELETE(request: NextRequest) {
  return withErrorHandling(async () => {
    const identity = await resolveCart(request);
    const cart = await clearCartCoupon(identity.cartId);

    const response = NextResponse.json({ cart });
    applyCartCookies(response, identity);
    return response;
  });
}
