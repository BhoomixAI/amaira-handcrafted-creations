import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../db";
import { validationError } from "../http/errors";
import { couponDiscountPaise } from "../pricing";

export type ValidatedCoupon = {
  id: string;
  code: string;
  description: string | null;
  type: "PERCENT" | "FLAT";
  value: number;
  discountPaise: number;
  minOrderValuePaise: number;
};

export async function validateCouponCode(
  rawCode: string,
  subtotalPaise: number,
  userId?: string | null,
  client: Prisma.TransactionClient = prisma,
): Promise<ValidatedCoupon> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) throw validationError("Invalid coupon code");

  const coupon = await client.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw validationError("Coupon is not valid");

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) throw validationError("Coupon is not active yet");
  if (coupon.endsAt && coupon.endsAt < now) throw validationError("Coupon has expired");
  if (subtotalPaise < coupon.minOrderValue) {
    throw validationError(`Add items worth more before using ${code}`);
  }

  const globalUses = await client.couponUsage.count({ where: { couponId: coupon.id } });
  if (coupon.usageLimit !== null && globalUses >= coupon.usageLimit) {
    throw validationError("Coupon has reached its usage limit");
  }

  if (coupon.perCustomerLimit !== null) {
    if (!userId) throw validationError("Log in to use this coupon");
    const userUses = await client.couponUsage.count({
      where: { couponId: coupon.id, userId },
    });
    if (userUses >= coupon.perCustomerLimit) {
      throw validationError("You have already used this coupon");
    }
  }

  return {
    id: coupon.id,
    code: coupon.code,
    description: coupon.description,
    type: coupon.type,
    value: coupon.value,
    discountPaise: couponDiscountPaise(coupon, subtotalPaise),
    minOrderValuePaise: coupon.minOrderValue,
  };
}

export async function resolveCartCoupon(
  rawCode: string | null | undefined,
  subtotalPaise: number,
  userId?: string | null,
  client: Prisma.TransactionClient = prisma,
): Promise<ValidatedCoupon | null> {
  if (!rawCode) return null;
  try {
    return await validateCouponCode(rawCode, subtotalPaise, userId, client);
  } catch {
    return null;
  }
}
