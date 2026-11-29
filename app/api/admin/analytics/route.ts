import type { NextRequest } from "next/server";
import { withAdmin } from "@/server/http/admin";
import { getAnalytics } from "@/server/services/admin/analytics";

export async function GET(request: NextRequest) {
  return withAdmin(request, () => getAnalytics());
}
