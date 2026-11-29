import type { NextRequest } from "next/server";
import { withAdmin } from "@/server/http/admin";
import { listReviews } from "@/server/services/admin/reviews";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => ({ reviews: await listReviews() }));
}
