import type { NextRequest } from "next/server";
import { requireUser } from "@/server/auth/session";
import { paginated, parsePagination } from "@/server/http/pagination";
import { withErrorHandling } from "@/server/http/route";
import { listUserOrders } from "@/server/services/orders";

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const pagination = parsePagination(request.nextUrl.searchParams);
    const result = await listUserOrders(user.id, pagination.page, pagination.limit);
    return paginated(result.orders, result.total, pagination);
  });
}
