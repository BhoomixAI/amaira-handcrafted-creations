import type { NextRequest } from "next/server";
import { constantTimeEqual } from "@/server/auth/secrets";
import { getEnv } from "@/server/env";
import { unauthorized } from "@/server/http/errors";
import { withErrorHandling } from "@/server/http/route";
import { releaseUnpaidOrders } from "@/server/services/orders";

async function runReleaseUnpaidOrders(request: NextRequest) {
  return withErrorHandling(async () => {
    const header = request.headers.get("authorization");
    const token = header?.startsWith("Bearer ")
      ? header.slice("Bearer ".length).trim()
      : request.nextUrl.searchParams.get("secret");

    if (!token || !constantTimeEqual(token, getEnv().CRON_SECRET)) {
      throw unauthorized("Invalid cron secret");
    }

    return releaseUnpaidOrders();
  });
}

export async function GET(request: NextRequest) {
  return runReleaseUnpaidOrders(request);
}

export async function POST(request: NextRequest) {
  return runReleaseUnpaidOrders(request);
}
