import type { NextRequest } from "next/server";
import { idParamSchema, productImageUpdateSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { deleteProductImage, updateProductImage } from "@/server/services/admin/catalogue";

type RouteContext = { params: Promise<{ id: string; imageId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id, imageId } = await context.params;
    const body = await parseJson(request, productImageUpdateSchema);
    return {
      image: await updateProductImage(idParamSchema.parse(id), idParamSchema.parse(imageId), body),
    };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id, imageId } = await context.params;
    return await deleteProductImage(idParamSchema.parse(id), idParamSchema.parse(imageId));
  });
}
