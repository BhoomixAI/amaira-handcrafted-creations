import type { NextRequest } from "next/server";
import { idParamSchema, variantSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { addVariant } from "@/server/services/admin/catalogue";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  return withAdmin(request, async () => {
    const { id } = await context.params;
    const body = await parseJson(request, variantSchema);
    return { variant: await addVariant(idParamSchema.parse(id), body) };
  });
}
