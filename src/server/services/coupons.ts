import { Prisma } from "../../generated/prisma/client";
import { formatPaise } from "../../lib/format";
import { prisma } from "../db";
import { validationError } from "../http/errors";
import { couponDiscountPaise } from "../pricing";

export type FeaturedCoupon = {
  code: string;
  description: string | null;
  discountLabel: string;
};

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

function percentLabel(basisPoints: number): string {
  const percent = basisPoints / 100;
  return `${Number.isInteger(percent) ? percent : percent.toFixed(2).replace(/\.?0+$/, "")}%`;
}

export async function getFeaturedCoupon(
  rawCode: string | null | undefined,
  client: Prisma.TransactionClient = prisma,
): Promise<FeaturedCoupon | null> {
  const code = rawCode?.trim().toUpperCase();
  if (!code || !/^[A-Z0-9_-]{3,30}$/.test(code)) return null;

  const coupon = await client.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) return null;

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) return null;
  if (coupon.endsAt && coupon.endsAt < now) return null;

  const globalUses = await client.couponUsage.count({ where: { couponId: coupon.id } });
  if (coupon.usageLimit !== null && globalUses >= coupon.usageLimit) return null;

  return {
    code: coupon.code,
    description: coupon.description,
    discountLabel:
      coupon.type === "PERCENT" ? percentLabel(coupon.value) : formatPaise(coupon.value),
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
