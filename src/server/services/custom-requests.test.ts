import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => {
  const prisma = {
    $transaction: vi.fn(async (callback: (tx: unknown) => unknown) => callback(prisma)),
    customRequestNumberSequence: { update: vi.fn() },
    customRequest: { create: vi.fn(), findUnique: vi.fn() },
  };
  return { prisma };
});

import { prisma } from "../db";
import { createCustomRequest, getTrackableRequest } from "./custom-requests";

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

  it("does not expose ownerNotes from the public tracking lookup", async () => {
    const findUnique = prisma.customRequest.findUnique as unknown as ReturnType<typeof vi.fn>;
    findUnique.mockResolvedValue({
      id: "request-1",
      requestNumber: "CR-08",
      status: "QUOTED",
      name: "Test Customer",
      phone: "9876543210",
      email: null,
      occasion: null,
      itemType: null,
      colours: null,
      budget: null,
      budgetText: null,
      neededBy: null,
      quantity: 1,
      description: "A handmade gift",
      quotedPrice: 45000,
      ownerNotes: "Private owner note",
      customerMessage: null,
      createdAt: new Date("2026-11-29T10:00:00Z"),
      updatedAt: new Date("2026-11-29T10:00:00Z"),
      images: [],
    });

    const result = await getTrackableRequest("CR-08", "9876543210");

    expect("ownerNotes" in result).toBe(false);
    expect((result as Record<string, unknown>).ownerNotes).toBeUndefined();
  });

  it("rejects past neededBy dates by Asia/Kolkata calendar day", async () => {
    const pastDate = new Date(Date.now() - 2 * 86400000);
    await expect(
      createCustomRequest({
        name: "Test Customer",
        phone: "9876543210",
        description: "A handmade gift",
        neededBy: pastDate,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("accepts today and stores neededBy as a date-only value", async () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
    const todayStr = `${get("year")}-${get("month")}-${get("day")}`;

    const result = await createCustomRequest({
      name: "Test Customer",
      phone: "9876543210",
      description: "A handmade gift",
      neededBy: new Date(`${todayStr}T12:30:00+05:30`),
    });

    expect(result.neededBy?.toISOString()).toBe(`${todayStr}T00:00:00.000Z`);
  });
});
