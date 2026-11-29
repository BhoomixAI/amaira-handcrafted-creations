import type { NextRequest } from "next/server";
import { idParamSchema, reviewUpdateSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { deleteReview, updateReview } from "@/server/services/admin/reviews";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    const body = await parseJson(request, reviewUpdateSchema);
    return { review: await updateReview(idParamSchema.parse(id), body) };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    return await deleteReview(idParamSchema.parse(id));
  });
}
