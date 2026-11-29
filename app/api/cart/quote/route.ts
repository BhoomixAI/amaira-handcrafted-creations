import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { applyCartCookies, getCartQuote, resolveCart } from "@/server/services/cart";

const schema = z.object({
  deliveryMethod: z.enum(["STANDARD", "PORTER_SAME_DAY"]).default("STANDARD"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code")
    .optional(),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const identity = await resolveCart(request);
    const user = await getSessionUser(request);
    const quote = await getCartQuote(identity.cartId, body.deliveryMethod, body.pincode, user?.id);

    const response = NextResponse.json({ quote });
    applyCartCookies(response, identity);
    return response;
  });
}
