import type { NextRequest } from "next/server";
import { categorySchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { createCategory, listCategories } from "@/server/services/admin/catalogue";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => ({ categories: await listCategories() }));
}

export async function POST(request: NextRequest) {
  return withAdmin(request, async () => {
    const body = await parseJson(request, categorySchema);
    return { category: await createCategory(body) };
  });
}
