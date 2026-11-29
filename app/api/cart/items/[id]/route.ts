import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { withErrorHandling, parseJson } from "@/server/http/route";
import {
  applyCartCookies,
  removeCartItem,
  resolveCart,
  setCartItemQuantity,
} from "@/server/services/cart";

const quantitySchema = z.object({ quantity: z.number().int().min(1).max(100) });
const idSchema = z.string().trim().min(1).max(64);

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const { id } = await context.params;
    const itemId = idSchema.parse(id);
    const body = await parseJson(request, quantitySchema);
    const identity = await resolveCart(request);
    const cart = await setCartItemQuantity(identity.cartId, itemId, body.quantity);

    const response = NextResponse.json({ cart });
    applyCartCookies(response, identity);
    return response;
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const { id } = await context.params;
    const itemId = idSchema.parse(id);
    const identity = await resolveCart(request);
    const cart = await removeCartItem(identity.cartId, itemId);

    const response = NextResponse.json({ cart });
    applyCartCookies(response, identity);
    return response;
  });
}
