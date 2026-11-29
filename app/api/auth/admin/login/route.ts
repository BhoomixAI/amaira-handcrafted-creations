import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { setSessionCookie } from "@/server/auth/session";
import { getClientIp } from "@/server/http/request";
import { parseJson, withErrorHandling } from "@/server/http/route";
import { loginAdmin } from "@/server/services/auth";

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    const body = await parseJson(request, schema);
    const result = await loginAdmin(body.email, body.password, getClientIp(request));

    const response = NextResponse.json(result);
    setSessionCookie(response, result.token);
    return response;
  });
}
