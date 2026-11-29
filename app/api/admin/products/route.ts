import type { NextRequest } from "next/server";
import { productSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { paginated, parsePagination } from "@/server/http/pagination";
import { parseJson } from "@/server/http/route";
import { createProduct, listProducts } from "@/server/services/admin/catalogue";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => {
    const pagination = parsePagination(request.nextUrl.searchParams);
    const rawActive = request.nextUrl.searchParams.get("isActive");
    const result = await listProducts(pagination.page, pagination.limit, {
      categoryId: request.nextUrl.searchParams.get("categoryId") ?? undefined,
      q: request.nextUrl.searchParams.get("q") ?? undefined,
      isActive: rawActive === "true" ? true : rawActive === "false" ? false : undefined,
    });
    return paginated(result.products, result.total, pagination);
  });
}

export async function POST(request: NextRequest) {
  return withAdmin(request, async () => {
    const body = await parseJson(request, productSchema);
    return { product: await createProduct(body) };
  });
}
