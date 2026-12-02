import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => {
  const prisma = {
    $transaction: vi.fn(async (callback: (tx: unknown) => unknown) => callback(prisma)),
    customRequestNumberSequence: { update: vi.fn() },
    customRequest: { create: vi.fn() },
  };
  return { prisma };
});

import { prisma } from "../db";
import { createCustomRequest } from "./custom-requests";

const sequenceUpdate = prisma.customRequestNumberSequence.update as unknown as ReturnType<
  typeof vi.fn
>;
const requestCreate = prisma.customRequest.create as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  sequenceUpdate.mockResolvedValue({ nextValue: 9 });
  requestCreate.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
    id: "request-1",
    requestNumber: data.requestNumber,
    status: "NEW",
    name: data.name,
    phone: data.phone,
    email: data.email ?? null,
    occasion: data.occasion ?? null,
    itemType: data.itemType ?? null,
    colours: data.colours ?? null,
    budget: data.budget ?? null,
    budgetText: data.budgetText ?? null,
    neededBy: data.neededBy ?? null,
    quantity: data.quantity,
    description: data.description,
    quotedPrice: null,
    ownerNotes: data.ownerNotes ?? null,
    createdAt: new Date("2026-11-29T10:00:00Z"),
    updatedAt: new Date("2026-11-29T10:00:00Z"),
    images: [],
  }));
});

describe("custom requests", () => {
  it("creates CR-numbered requests with normalised phone numbers", async () => {
    const result = await createCustomRequest({
      name: "Test Customer",
      phone: "+91 98765 43210",
      description: "A handmade gift for a birthday.",
      quantity: 2,
    });

    expect(result.requestNumber).toBe("CR-08");
    expect(result.phone).toBe("9876543210");
    expect(result.statusLabel).toBe("New");
  });

  it("rejects reference images outside Cloudinary", async () => {
    await expect(
      createCustomRequest({
        name: "Test Customer",
        phone: "9876543210",
        description: "A handmade gift for a birthday.",
        imageUrls: ["https://example.com/reference.jpg"],
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("ownerNotes is stripped from serialized public output", async () => {
    const result = await createCustomRequest({
      name: "Test Customer",
      phone: "9876543210",
      description: "A handmade gift",
    });

    // serializeCustomRequest no longer includes ownerNotes in public response
    const hasOwnerNotes = "ownerNotes" in result;
    expect(hasOwnerNotes).toBe(false);
  });

  it("rejects past neededBy dates", async () => {
    const pastDate = new Date(Date.now() - 86400000);
    await expect(
      createCustomRequest({
        name: "Test Customer",
        phone: "9876543210",
        description: "A handmade gift",
        neededBy: pastDate,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
