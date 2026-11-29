import type { NextRequest } from "next/server";
import { idParamSchema, variantSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { deleteVariant, updateVariant } from "@/server/services/admin/catalogue";

type RouteContext = { params: Promise<{ id: string; variantId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id, variantId } = await context.params;
    const body = await parseJson(request, variantSchema.partial());
    return {
      variant: await updateVariant(idParamSchema.parse(id), idParamSchema.parse(variantId), body),
    };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id, variantId } = await context.params;
    return await deleteVariant(idParamSchema.parse(id), idParamSchema.parse(variantId));
  });
}
