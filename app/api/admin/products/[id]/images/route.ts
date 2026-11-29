import type { NextRequest } from "next/server";
import { idParamSchema, productImageSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { addProductImage } from "@/server/services/admin/catalogue";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    const body = await parseJson(request, productImageSchema);
    return { image: await addProductImage(idParamSchema.parse(id), body) };
  });
}
