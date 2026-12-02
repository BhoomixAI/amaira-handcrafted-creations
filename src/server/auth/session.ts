import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "../db";
import { Prisma, type User } from "../../generated/prisma/client";
import { CART_COOKIE, SESSION_COOKIE } from "../http/cookies";
import { forbidden, unauthorized } from "../http/errors";
import { generateSessionToken, hashSessionToken } from "./secrets";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export type PublicUser = Pick<User, "id" | "name" | "phone" | "email" | "role" | "createdAt">;

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function createSession(
  userId: string,
  client: Prisma.TransactionClient = prisma,
): Promise<string> {
  const token = generateSessionToken();
  await client.session.create({
    data: {
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt: new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000),
    },
  });
  return token;
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    ...cookieOptions(),
    name: SESSION_COOKIE,
    value: token,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    ...cookieOptions(),
    name: SESSION_COOKIE,
    value: "",
    maxAge: 0,
  });
}

export function clearCartCookie(response: NextResponse): void {
  response.cookies.set({
    ...cookieOptions(),
    name: CART_COOKIE,
    value: "",
    maxAge: 0,
  });
}

export async function getSessionUserFromToken(token: string | undefined): Promise<User | null> {
  if (!token || token.length > 200) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: true },
  });

  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
}

export async function getSessionUser(request: NextRequest): Promise<User | null> {
  return getSessionUserFromToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export async function requireUser(request: NextRequest): Promise<User> {
  const user = await getSessionUser(request);
  if (!user) throw unauthorized("Please sign in");
  return user;
}

export async function requireAdmin(request: NextRequest): Promise<User> {
  const user = await requireUser(request);
  if (user.role !== "ADMIN") throw forbidden("Admin access required");
  return user;
}
