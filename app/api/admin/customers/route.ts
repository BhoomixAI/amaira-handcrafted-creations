import type { NextRequest } from "next/server";
import { withAdmin } from "@/server/http/admin";
import { paginated, parsePagination } from "@/server/http/pagination";
import { listCustomers } from "@/server/services/admin/customers";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => {
    const pagination = parsePagination(request.nextUrl.searchParams);
    const result = await listCustomers(
      pagination.page,
      pagination.limit,
      request.nextUrl.searchParams.get("q") ?? undefined,
    );
    return paginated(result.customers, result.total, pagination);
  });
}
