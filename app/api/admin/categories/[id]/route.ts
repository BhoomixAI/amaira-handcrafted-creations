import type { NextRequest } from "next/server";
import { categorySchema, idParamSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { deleteCategory, updateCategory } from "@/server/services/admin/catalogue";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    const body = await parseJson(request, categorySchema.partial());
    return { category: await updateCategory(idParamSchema.parse(id), body) };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    return await deleteCategory(idParamSchema.parse(id));
  });
}
