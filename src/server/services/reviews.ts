import { Prisma } from "@/generated/prisma/client";
import { prisma } from "../db";
import { conflict, notFound, validationError } from "../http/errors";

export async function createCustomerReview(input: {
  userId: string;
  productId: string;
  rating: number;
  title?: string;
  text: string;
}) {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw validationError("Rating must be between 1 and 5");
  }
  const text = input.text.trim();
  if (!text) throw validationError("Review text is required");

  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true, isActive: true },
  });
  if (!product || !product.isActive) throw notFound("Product not found");

  const delivered = await prisma.orderItem.findFirst({
    where: {
      productId: input.productId,
      order: { userId: input.userId, status: "DELIVERED" },
    },
    select: { id: true },
  });
  if (!delivered) throw conflict("You can review this product after a delivered order");

  const existing = await prisma.review.findFirst({
    where: { productId: input.productId, userId: input.userId },
  });
  if (existing) throw conflict("You have already reviewed this product");

  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { name: true, phone: true },
  });
  const name =
    user?.name?.trim() || (user?.phone ? `Customer ${user.phone.slice(-4)}` : "Customer");

  try {
    return await prisma.review.create({
      data: {
        productId: input.productId,
        userId: input.userId,
        name,
        rating: input.rating,
        title: input.title?.trim() || null,
        text,
        isPublished: false,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw conflict("You have already reviewed this product");
    }
    throw error;
  }
}

export async function getMyReviewEligibility(userId: string, productId: string) {
  const [delivered, existing] = await Promise.all([
    prisma.orderItem.findFirst({
      where: { productId, order: { userId, status: "DELIVERED" } },
      select: { id: true },
    }),
    prisma.review.findFirst({
      where: { productId, userId },
      select: { id: true, isPublished: true },
    }),
  ]);
  return {
    canReview: Boolean(delivered) && !existing,
    hasReviewed: Boolean(existing),
    reviewId: existing?.id ?? null,
    isPublished: existing?.isPublished ?? false,
  };
}
