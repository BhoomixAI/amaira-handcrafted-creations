import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    product: { findUnique: vi.fn() },
    orderItem: { findFirst: vi.fn() },
    review: { findFirst: vi.fn(), create: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));
vi.mock("../db", () => ({ prisma: mocks.prisma }));

import { createCustomerReview } from "./reviews";

beforeEach(() => vi.clearAllMocks());

describe("createCustomerReview", () => {
  it("rejects when user has no delivered order for product", async () => {
    mocks.prisma.product.findUnique.mockResolvedValue({ id: "p1", isActive: true });
    mocks.prisma.orderItem.findFirst.mockResolvedValue(null);
    await expect(
      createCustomerReview({ userId: "u1", productId: "p1", rating: 5, text: "Great" }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("rejects duplicate review", async () => {
    mocks.prisma.product.findUnique.mockResolvedValue({ id: "p1", isActive: true });
    mocks.prisma.orderItem.findFirst.mockResolvedValue({ id: "oi1" });
    mocks.prisma.review.findFirst.mockResolvedValue({ id: "r1" });
    await expect(
      createCustomerReview({ userId: "u1", productId: "p1", rating: 5, text: "Great" }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("maps unique violation to conflict", async () => {
    const { Prisma } = await import("@/generated/prisma/client");
    mocks.prisma.product.findUnique.mockResolvedValue({ id: "p1", isActive: true });
    mocks.prisma.orderItem.findFirst.mockResolvedValue({ id: "oi1" });
    mocks.prisma.review.findFirst.mockResolvedValue(null);
    mocks.prisma.user.findUnique.mockResolvedValue({ name: "Asha", phone: "9876543210" });
    mocks.prisma.review.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("dup", {
        code: "P2002",
        clientVersion: "test",
      } as never),
    );
    await expect(
      createCustomerReview({ userId: "u1", productId: "p1", rating: 5, text: "Great" }),
    ).rejects.toMatchObject({ status: 409, message: "You have already reviewed this product" });
  });

  it("creates unpublished review for eligible user", async () => {
    mocks.prisma.product.findUnique.mockResolvedValue({ id: "p1", isActive: true });
    mocks.prisma.orderItem.findFirst.mockResolvedValue({ id: "oi1" });
    mocks.prisma.review.findFirst.mockResolvedValue(null);
    mocks.prisma.user.findUnique.mockResolvedValue({ name: "Asha", phone: "9876543210" });
    mocks.prisma.review.create.mockResolvedValue({ id: "r1", isPublished: false, rating: 5 });
    const result = await createCustomerReview({
      userId: "u1",
      productId: "p1",
      rating: 5,
      text: "Great",
    });
    expect(mocks.prisma.review.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ isPublished: false, userId: "u1", productId: "p1" }),
      }),
    );
    expect(result.isPublished).toBe(false);
  });
});
