import type { NextRequest } from "next/server";
import { z } from "zod";
import { requireUser } from "@/server/auth/session";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { getProfile, updateProfile } from "@/server/services/account";

export async function GET(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    return { profile: await getProfile(user.id) };
  });
}

export async function PATCH(request: NextRequest) {
  return withErrorHandling(async () => {
    const user = await requireUser(request);
    const body = await parseJson(
      request,
      z
        .object({
          name: z.string().trim().min(2).max(100).optional(),
          email: z
            .union([z.string().trim().toLowerCase().email().max(200), z.literal("")])
            .optional(),
        })
        .refine((value) => Object.keys(value).length > 0, "No changes supplied"),
    );

    return {
      profile: await updateProfile(user.id, {
        name: body.name,
        email: body.email === "" ? null : body.email,
      }),
    };
  });
}
