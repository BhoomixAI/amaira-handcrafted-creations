import type { NextRequest } from "next/server";
import { addressSchema, idParamSchema } from "@/server/admin-schemas";
import { requireUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { deleteAddress, updateAddress } from "@/server/services/account";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const { id } = await context.params;
    const addressId = idParamSchema.parse(id);
    const body = await parseJson(request, addressSchema.partial());
    return { address: await updateAddress(user.id, addressId, body) };
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const { id } = await context.params;
    const addressId = idParamSchema.parse(id);
    return await deleteAddress(user.id, addressId);
  });
}
