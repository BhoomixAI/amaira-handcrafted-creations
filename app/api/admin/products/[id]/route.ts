import type { NextRequest } from "next/server";
import { idParamSchema, productUpdateSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { deleteProduct, getAdminProduct, updateProduct } from "@/server/services/admin/catalogue";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    return { product: await getAdminProduct(idParamSchema.parse(id)) };
  });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    const body = await parseJson(request, productUpdateSchema);
    return { product: await updateProduct(idParamSchema.parse(id), body) };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    return await deleteProduct(idParamSchema.parse(id));
  });
}
