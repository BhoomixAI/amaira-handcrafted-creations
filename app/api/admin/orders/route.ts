import type { NextRequest } from "next/server";
import { z } from "zod";
import { orderStatusSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { paginated, parsePagination } from "@/server/http/pagination";
import { listOrders } from "@/server/services/admin/orders";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => {
    const pagination = parsePagination(request.nextUrl.searchParams);
    const rawStatus = request.nextUrl.searchParams.get("status");
    const rawPaymentStatus = request.nextUrl.searchParams.get("paymentStatus");
    const result = await listOrders(pagination.page, pagination.limit, {
      status: rawStatus ? orderStatusSchema.parse(rawStatus) : undefined,
      paymentStatus: rawPaymentStatus
        ? z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).parse(rawPaymentStatus)
        : undefined,
      q: request.nextUrl.searchParams.get("q") ?? undefined,
    });
    return paginated(result.orders, result.total, pagination);
  });
}
