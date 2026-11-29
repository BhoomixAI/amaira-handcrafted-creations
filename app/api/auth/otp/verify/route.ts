import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { clearCartCookie, setSessionCookie } from "@/server/auth/session";
import { CART_COOKIE } from "@/server/http/cookies";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { verifyOtp } from "@/server/services/auth";

const schema = z.object({
  phone: z.string().trim().min(8).max(15),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code"),
  cartToken: z.string().trim().min(1).max(100).optional(),
  wishlistProductIds: z.array(z.string().trim().min(1).max(64)).max(100).optional(),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const cartToken = body.cartToken ?? request.cookies.get(CART_COOKIE)?.value;
    const result = await verifyOtp({
      phone: body.phone,
      code: body.code,
      cartToken,
      wishlistProductIds: body.wishlistProductIds,
      ip: getClientIp(request),
    });

    const response = NextResponse.json(result);
    setSessionCookie(response, result.token);
    clearCartCookie(response);
    return response;
  });
}
