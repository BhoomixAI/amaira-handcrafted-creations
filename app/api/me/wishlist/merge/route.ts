import type { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { mergeGuestWishlist } from "@/server/services/wishlist";

const schema = z.object({
  productIds: z.array(z.string().trim().min(1).max(64)).max(100),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const body = await parseJson(request, schema);
    return { items: await mergeGuestWishlist(user.id, body.productIds) };
  });
}
