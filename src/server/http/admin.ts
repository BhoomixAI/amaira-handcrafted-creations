import type { NextRequest } from "next/server";
import type { User } from "../../generated/prisma/client";
import { requireAdmin } from "../auth/session";
import { withErrorHandling } from "./route";

type HandlerResult = Response | object | void;

export function withAdmin(
  request: NextRequest,
  handler: (admin: User) => Promise<HandlerResult> | HandlerResult,
): Promise<Response> {
  return withErrorHandling(async () => {
    const admin = await requireAdmin(request);
    return handler(admin);
  });
}
