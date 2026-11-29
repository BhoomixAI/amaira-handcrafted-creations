import { prisma } from "../db";
import { notFound, validationError } from "../http/errors";
import { normalisePhone } from "../validation";

export type AddressInput = {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
};

function serialiseAddress(address: {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  createdAt: Date;
}) {
  return {
    id: address.id,
    name: address.name,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2,
    landmark: address.landmark,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    isDefault: address.isDefault,
    createdAt: address.createdAt,
  };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw notFound("Account not found");
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function updateProfile(
  userId: string,
  input: { name?: string; email?: string | null },
) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      email: input.email === undefined ? undefined : input.email || null,
    },
  });
  return getProfile(userId);
}

export async function getAddresses(userId: string) {
  const addresses = await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
  return addresses.map(serialiseAddress);
}

export async function createAddress(userId: string, input: AddressInput) {
  const phone = normalisePhone(input.phone);
  if (!phone) throw validationError("Enter a valid phone number");

  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    const address = await tx.address.create({
      data: {
        userId,
        name: input.name,
        phone,
        line1: input.line1,
        line2: input.line2 ?? null,
        landmark: input.landmark ?? null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        isDefault: input.isDefault ?? false,
      },
    });
    return serialiseAddress(address);
  });
}

export async function updateAddress(userId: string, id: string, input: Partial<AddressInput>) {
  const existing = await prisma.address.findFirst({ where: { id, userId } });
  if (!existing) throw notFound("Address not found");

  const phone = input.phone === undefined ? undefined : normalisePhone(input.phone);
  if (input.phone !== undefined && !phone) throw validationError("Enter a valid phone number");

  return prisma.$transaction(async (tx) => {
    if (input.isDefault) {
      await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    const address = await tx.address.update({
      where: { id },
      data: {
        name: input.name,
        phone: phone ?? undefined,
        line1: input.line1,
        line2: input.line2,
        landmark: input.landmark,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        isDefault: input.isDefault,
      },
    });
    return serialiseAddress(address);
  });
}

export async function deleteAddress(userId: string, id: string) {
  const result = await prisma.address.deleteMany({ where: { id, userId } });
  if (result.count === 0) throw notFound("Address not found");
  return { deleted: true };
}
