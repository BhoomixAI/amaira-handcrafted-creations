import type { NextRequest } from "next/server";
import { customRequestNumberSchema, customRequestUpdateSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import {
  getAdminCustomRequest,
  updateCustomRequest,
} from "@/server/services/admin/custom-requests";

type RouteContext = { params: Promise<{ requestNumber: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { requestNumber } = await context.params;
    return { request: await getAdminCustomRequest(customRequestNumberSchema.parse(requestNumber)) };
  });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { requestNumber } = await context.params;
    const body = await parseJson(request, customRequestUpdateSchema);
    return {
      request: await updateCustomRequest(customRequestNumberSchema.parse(requestNumber), body),
    };
  });
}
