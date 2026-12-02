import "server-only";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../db";

const defaults = {
  id: 1,
  porterSameDayFee: 9900,
  standardFee: 6000,
  freeStandardDeliveryAbove: 99900,
  porterAllowedPincodePrefixes: ["11"] as string[],
  codEnabled: true,
  codMaxOrderValue: null as number | null,
  razorpayEnabled: true,
  autoCancelUnpaidAfterMinutes: 30,
  shopName: "Amaira Handcraft Creation",
  shopPhone: null as string | null,
  whatsappNumber: null as string | null,
  shopEmail: null as string | null,
  instagramUrl: "https://www.instagram.com/amairahandcraft_creation/",
  addressText: null as string | null,
  founderStory: null as string | null,
  shippingPolicy: null as string | null,
  returnsPolicy: null as string | null,
  cancellationPolicy: null as string | null,
  featuredCouponCode: null as string | null,
  updatedAt: new Date(0),
  createdAt: new Date(0),
};

export async function getStoreSettings(client: Prisma.TransactionClient = prisma) {
  const settings = await client.storeSettings.findUnique({ where: { id: 1 } });
  return settings ?? defaults;
}

export async function updateStoreSettings(client: Prisma.TransactionClient = prisma) {
  return client.storeSettings.update({ where: { id: 1 }, data: {} });
}
