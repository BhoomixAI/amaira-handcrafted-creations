import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { addCartItem, applyCartCookies, resolveCart } from "@/server/services/cart";

const schema = z.object({
  variantId: z.string().trim().min(1).max(64),
  quantity: z.number().int().min(1).max(100).default(1),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const identity = await resolveCart(request);
    const cart = await addCartItem(identity.cartId, body.variantId, body.quantity);

    const response = NextResponse.json({ cart });
    applyCartCookies(response, identity);
    return response;
  });
}
