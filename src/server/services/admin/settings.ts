import { prisma } from "../../db";
import { validationError } from "../../http/errors";
import { getStoreSettings } from "../settings";

export type SettingsInput = Partial<{
  porterSameDayFee: number;
  standardFee: number;
  freeStandardDeliveryAbove: number;
  porterAllowedPincodePrefixes: string[];
  codEnabled: boolean;
  codMaxOrderValue: number | null;
  razorpayEnabled: boolean;
  autoCancelUnpaidAfterMinutes: number;
  shopName: string;
  shopPhone: string | null;
  whatsappNumber: string | null;
  shopEmail: string | null;
  instagramUrl: string | null;
  addressText: string | null;
  founderStory: string | null;
  shippingPolicy: string | null;
  returnsPolicy: string | null;
  cancellationPolicy: string | null;
  featuredCouponCode: string | null;
}>;

export async function getAdminSettings() {
  return getStoreSettings();
}

export async function updateSettings(input: SettingsInput) {
  for (const key of [
    "porterSameDayFee",
    "standardFee",
    "freeStandardDeliveryAbove",
    "codMaxOrderValue",
    "autoCancelUnpaidAfterMinutes",
  ] as const) {
    const value = input[key];
    if (value !== undefined && value !== null && (!Number.isInteger(value) || value < 0)) {
      throw validationError(`${key} must be a non-negative integer`);
    }
  }
  if (input.porterAllowedPincodePrefixes?.some((prefix) => !/^\d{1,6}$/.test(prefix))) {
    throw validationError("PIN code prefixes must contain digits only");
  }

  await prisma.storeSettings.update({ where: { id: 1 }, data: input });
  return getAdminSettings();
}
