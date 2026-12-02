import type { NextRequest } from "next/server";
import { withErrorHandling, parseJson } from "@/server/http/route";
import { requireUser } from "@/server/auth/session";
import { createReviewSchema } from "@/server/schemas/reviews";
import { createCustomerReview, getMyReviewEligibility } from "@/server/services/reviews";

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const body = await parseJson(request, createReviewSchema);
    const review = await createCustomerReview({ userId: user.id, ...body });
    return { review };
  });
}

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    if (!productId) return { canReview: false, hasReviewed: false };
    return getMyReviewEligibility(user.id, productId);
  });
}
