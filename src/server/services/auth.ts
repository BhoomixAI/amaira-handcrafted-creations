import bcrypt from "bcryptjs";
import { type User } from "../../generated/prisma/client";
import { getOtpProvider } from "../auth/otp";
import { constantTimeEqual, generateOtpCode, hashOtp, hashSessionToken } from "../auth/secrets";
import { createSession, toPublicUser } from "../auth/session";
import { prisma } from "../db";
import { internalError, tooManyRequests, unauthorized, validationError } from "../http/errors";
import { getRateLimiter } from "../rate-limit";
import { mergeGuestCart, mergeWishlist } from "../services/auth-merge";

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("unused-password-for-timing", 12);

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  const phone = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw validationError("Enter a valid 10-digit Indian mobile number");
  }
  return phone;
}

async function rateLimit(key: string, limit: number, windowMs: number): Promise<void> {
  if (!(await getRateLimiter().allow(key, limit, windowMs))) throw tooManyRequests();
}

export async function sendOtp(rawPhone: string, ip: string): Promise<{ sent: true }> {
  const phone = normalizePhone(rawPhone);

  await rateLimit(`otp:send:phone:${phone}`, 3, 10 * 60 * 1000);
  await rateLimit(`otp:send:ip:${ip}`, 20, 10 * 60 * 1000);

  const code = generateOtpCode();
  try {
    const sent = await getOtpProvider().send(phone, code);
    await prisma.otpCode.create({
      data: {
        phone,
        codeHash: hashOtp(phone, code),
        providerId: sent && "providerId" in sent ? (sent.providerId ?? null) : null,
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "unknown_error";
    console.error("[otp/send]", { provider: getOtpProvider().name, detail });
    throw internalError("Could not send OTP. Please try again");
  }

  return { sent: true };
}

type VerifyOutcome = { ok: false; error: string } | { ok: true; user: User; token: string };

export async function verifyOtp(input: {
  phone: string;
  code: string;
  cartToken?: string;
  wishlistProductIds?: string[];
  ip: string;
}): Promise<{ user: ReturnType<typeof toPublicUser>; token: string }> {
  const phone = normalizePhone(input.phone);

  await rateLimit(`otp:verify:phone:${phone}`, 10, 10 * 60 * 1000);
  await rateLimit(`otp:verify:ip:${input.ip}`, 30, 10 * 60 * 1000);

  const outcome: VerifyOutcome = await prisma.$transaction(async (tx) => {
    const latest = await tx.otpCode.findFirst({
      where: { phone, consumedAt: null },
      orderBy: { createdAt: "desc" },
    });

    if (
      !latest ||
      latest.consumedAt ||
      latest.expiresAt <= new Date() ||
      latest.attempts >= MAX_OTP_ATTEMPTS
    ) {
      return { ok: false, error: "Invalid or expired OTP" };
    }

    const provider = getOtpProvider();
    const valid = provider.verify
      ? await provider.verify({ phone, code: input.code, providerId: latest.providerId })
      : constantTimeEqual(latest.codeHash, hashOtp(phone, input.code));
    if (!valid) {
      await tx.otpCode.update({
        where: { id: latest.id },
        data: { attempts: { increment: 1 } },
      });
      return { ok: false, error: "Invalid or expired OTP" };
    }

    await tx.otpCode.update({ where: { id: latest.id }, data: { consumedAt: new Date() } });
    const user = await tx.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });
    const token = await createSession(user.id, tx);

    await mergeGuestCart(tx, input.cartToken, user.id);
    await mergeWishlist(tx, user.id, input.wishlistProductIds ?? []);

    return { ok: true, user, token };
  });

  if (!outcome.ok) throw validationError(outcome.error);
  return { user: toPublicUser(outcome.user), token: outcome.token };
}

export async function loginAdmin(
  email: string,
  password: string,
  ip: string,
): Promise<{ user: ReturnType<typeof toPublicUser>; token: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  await rateLimit(`admin:login:ip:${ip}`, 10, 15 * 60 * 1000);
  await rateLimit(`admin:login:email:${normalizedEmail}`, 10, 15 * 60 * 1000);

  const admin = await prisma.user.findFirst({
    where: { email: normalizedEmail, role: "ADMIN" },
  });
  const passwordHash = admin?.passwordHash ?? DUMMY_PASSWORD_HASH;
  const matches = await bcrypt.compare(password, passwordHash);
  if (!admin || !matches) throw unauthorized("Invalid email or password");

  const token = await createSession(admin.id);
  return { user: toPublicUser(admin), token };
}

export async function logout(token: string | undefined): Promise<void> {
  if (!token || token.length > 200) return;
  await prisma.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
}

export const authCookieMaxAge = SESSION_MAX_AGE_SECONDS;
