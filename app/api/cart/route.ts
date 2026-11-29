import { NextResponse, type NextRequest } from "next/server";
import { applyCartCookies, getCart, resolveCart } from "@/server/services/cart";
import { withErrorHandling } from "@/server/http/route";

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const identity = await resolveCart(request);
    const cart = await getCart(identity.cartId);
    const response = NextResponse.json({ cart, cartToken: identity.cartToken });
    applyCartCookies(response, identity);
    return response;
  });
}
