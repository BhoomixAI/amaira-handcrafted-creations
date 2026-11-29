import type { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { addWishlistItem, getWishlist, removeWishlistItem } from "@/server/services/wishlist";

const productIdSchema = z.string().trim().min(1).max(64);

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    return { items: await getWishlist(user.id) };
  });
}

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const body = await parseJson(request, z.object({ productId: productIdSchema }));
    return { items: await addWishlistItem(user.id, body.productId) };
  });
}

export async function DELETE(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const productId = productIdSchema.parse(request.nextUrl.searchParams.get("productId"));
    return { items: await removeWishlistItem(user.id, productId) };
  });
}
