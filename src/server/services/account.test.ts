import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => ({
  prisma: {
    user: { findUnique: vi.fn(), update: vi.fn() },
    address: { findMany: vi.fn(), findFirst: vi.fn(), deleteMany: vi.fn() },
    $transaction: vi.fn(),
  },
}));

import { prisma } from "../db";
import { createAddress, deleteAddress, updateAddress } from "./account";

const transaction = prisma.$transaction as unknown as ReturnType<typeof vi.fn>;
const addressFindFirst = prisma.address.findFirst as unknown as ReturnType<typeof vi.fn>;
const addressDeleteMany = prisma.address.deleteMany as unknown as ReturnType<typeof vi.fn>;
const userUpdate = prisma.user.update as unknown as ReturnType<typeof vi.fn>;
const userFindUnique = prisma.user.findUnique as unknown as ReturnType<typeof vi.fn>;

const tx = {
  address: { updateMany: vi.fn(), create: vi.fn(), update: vi.fn() },
};

const addressInput = {
  name: "Demo Customer",
  phone: "+91 98765 43210",
  line1: "12 Demo Street",
  city: "Delhi",
  state: "Delhi",
  pincode: "110001",
};

beforeEach(() => {
  vi.clearAllMocks();
  transaction.mockImplementation(async (callback: (client: typeof tx) => unknown) => callback(tx));
  tx.address.create.mockResolvedValue({
    id: "address-1",
    ...addressInput,
    phone: "9876543210",
    line2: null,
    landmark: null,
    isDefault: true,
    createdAt: new Date("2026-11-29T10:00:00.000Z"),
  });
});

describe("account addresses", () => {
  it("normalises phone numbers and clears other defaults", async () => {
    await createAddress("user-1", { ...addressInput, isDefault: true });
    expect(tx.address.updateMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      data: { isDefault: false },
    });
    expect(tx.address.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ phone: "9876543210", isDefault: true }),
      }),
    );
  });

  it("rejects addresses owned by another customer", async () => {
    addressFindFirst.mockResolvedValue(null);
    await expect(updateAddress("user-1", "address-2", { city: "Gurgaon" })).rejects.toMatchObject({
      status: 404,
    });
  });

  it("reports missing addresses on delete", async () => {
    addressDeleteMany.mockResolvedValue({ count: 0 });
    await expect(deleteAddress("user-1", "missing")).rejects.toMatchObject({ status: 404 });
  });

  it("updates the profile without writing a password", async () => {
    userUpdate.mockResolvedValue({});
    userFindUnique.mockResolvedValue({
      id: "user-1",
      name: "Demo Customer",
      phone: "9876543210",
      email: null,
      role: "CUSTOMER",
      createdAt: new Date("2026-11-29T10:00:00.000Z"),
    });
    const { updateProfile } = await import("./account");
    await updateProfile("user-1", { name: "Demo Customer" });
    expect(userUpdate).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { name: "Demo Customer", email: undefined },
    });
  });
});
