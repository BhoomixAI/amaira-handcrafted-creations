import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { getEnv } from "../env";

function hmac(value: string): string {
  return createHmac("sha256", getEnv().SESSION_SECRET).update(value).digest("hex");
}

export function hashOtp(phone: string, code: string): string {
  return hmac(`otp:${phone}:${code}`);
}

export function hashSessionToken(token: string): string {
  return hmac(`session:${token}`);
}

export function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}
