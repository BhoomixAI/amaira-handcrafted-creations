import type { NextRequest } from "next/server";
import { addressSchema } from "@/server/admin-schemas";
import { requireUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { createAddress, getAddresses } from "@/server/services/account";

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    return { addresses: await getAddresses(user.id) };
  });
}

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const body = await parseJson(request, addressSchema);
    return { address: await createAddress(user.id, body) };
  });
}
