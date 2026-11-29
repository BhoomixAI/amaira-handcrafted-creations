import type { NextRequest } from "next/server";
import { z } from "zod";
import { withErrorHandling } from "@/server/http/route";
import { listProducts } from "@/server/services/catalogue";

const optionalInteger = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().nonnegative().optional(),
);

const querySchema = z
  .object({
    category: z.string().trim().min(1).max(100).optional(),
    q: z.string().trim().max(100).optional(),
    minPrice: optionalInteger,
    maxPrice: optionalInteger,
    inStock: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    sort: z.enum(["popular", "latest", "price_asc", "price_desc"]).default("popular"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    { message: "minPrice must be less than or equal to maxPrice", path: ["minPrice"] },
  );

export async function GET(request: NextRequest) {
  return withErrorHandling(() => {
    const query = querySchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    return listProducts(query, { page: query.page, limit: query.limit });
  });
}
