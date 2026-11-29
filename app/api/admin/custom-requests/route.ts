import type { NextRequest } from "next/server";
import { customRequestStatusSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { paginated, parsePagination } from "@/server/http/pagination";
import { listCustomRequests } from "@/server/services/admin/custom-requests";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => {
    const pagination = parsePagination(request.nextUrl.searchParams);
    const rawStatus = request.nextUrl.searchParams.get("status");
    const result = await listCustomRequests(pagination.page, pagination.limit, {
      status: rawStatus ? customRequestStatusSchema.parse(rawStatus) : undefined,
      q: request.nextUrl.searchParams.get("q") ?? undefined,
    });
    return paginated(result.requests, result.total, pagination);
  });
}
