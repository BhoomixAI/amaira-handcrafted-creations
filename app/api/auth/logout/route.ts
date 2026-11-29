import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/server/auth/session";
import { SESSION_COOKIE } from "@/server/http/cookies";
import { withErrorHandling } from "@/server/http/route";
import { logout } from "@/server/services/auth";

export async function POST(request: NextRequest) {
  return withErrorHandling(async () => {
    await logout(request.cookies.get(SESSION_COOKIE)?.value);
    const response = NextResponse.json({ loggedOut: true });
    clearSessionCookie(response);
    return response;
  });
}
