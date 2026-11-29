import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getVisitorId, setVisitorCookie } from "@/server/http/cookies";
import { withErrorHandling } from "@/server/http/route";
import { getProductBySlug } from "@/server/services/catalogue";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .regex(/^[a-zA-Z0-9-]+$/, "Invalid product slug");

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const { slug } = await context.params;
    const productSlug = slugSchema.parse(slug);
    const { visitorId, isNew } = getVisitorId(request);
    const result = await getProductBySlug(productSlug, visitorId);

    const response = NextResponse.json(result);
    if (isNew) setVisitorCookie(response, visitorId);
    return response;
  });
}
