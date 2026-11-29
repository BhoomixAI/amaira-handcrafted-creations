import type { NextRequest } from "next/server";
import { requireUser, toPublicUser } from "@/server/auth/session";
import { withErrorHandling } from "@/server/http/route";

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    return { user: toPublicUser(user) };
  });
}
