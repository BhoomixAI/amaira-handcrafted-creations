import { randomUUID } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CART_COOKIE, SESSION_COOKIE, VISITOR_COOKIE } from "@/lib/cookies";

export { CART_COOKIE, SESSION_COOKIE, VISITOR_COOKIE };

const visitorIdSchema = z.string().uuid();
const cartTokenSchema = z.string().uuid();

export function getVisitorId(request: NextRequest): { visitorId: string; isNew: boolean } {
  const existing = request.cookies.get(VISITOR_COOKIE)?.value;
  if (existing && visitorIdSchema.safeParse(existing).success) {
    return { visitorId: existing, isNew: false };
  }

  return { visitorId: randomUUID(), isNew: true };
}

export function getCartToken(request: NextRequest): string | null {
  const existing = request.cookies.get(CART_COOKIE)?.value;
  return existing && cartTokenSchema.safeParse(existing).success ? existing : null;
}

export function setCartCookie(response: NextResponse, cartToken: string): void {
  response.cookies.set(CART_COOKIE, cartToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function setVisitorCookie(response: NextResponse, visitorId: string): void {
  response.cookies.set(VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
