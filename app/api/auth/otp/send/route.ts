import type { NextRequest } from "next/server";
import { z } from "zod";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { sendOtp } from "@/server/services/auth";

const schema = z.object({
  phone: z.string().trim().min(8).max(15),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    return sendOtp(body.phone, getClientIp(request));
  });
}
