import type { NextRequest } from "next/server";
import { settingsSchema } from "@/server/admin-schemas";
import { withAdmin } from "@/server/http/admin";
import { parseJson } from "@/server/http/route";
import { getAdminSettings, updateSettings } from "@/server/services/admin/settings";

export async function GET(request: NextRequest) {
  return withAdmin(request, async () => ({ settings: await getAdminSettings() }));
}

export async function PATCH(request: NextRequest) {
  return withAdmin(request, async () => {
    const body = await parseJson(request, settingsSchema);
    const settings = await updateSettings({
      ...body,
      shopEmail: body.shopEmail === "" ? null : body.shopEmail,
      instagramUrl: body.instagramUrl === "" ? null : body.instagramUrl,
      featuredCouponCode: body.featuredCouponCode === "" ? null : body.featuredCouponCode,
    });
    return { settings };
  });
}
