import { prisma } from "../db";
import { notFound, validationError } from "../http/errors";
import { mergeWishlist } from "./auth-merge";

async function activeProduct(productId: string) {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
    select: { id: true, name: true, slug: true, basePrice: true },
  });
  if (!product) throw validationError("Product is not available");
  return product;
}

export async function getWishlist(userId: string) {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          basePrice: true,
          isActive: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id,
    productId: item.product.id,
    slug: item.product.slug,
    name: item.product.name,
    basePricePaise: item.product.basePrice,
    imageUrl: item.product.images[0]?.url ?? null,
    isActive: item.product.isActive,
    addedAt: item.createdAt,
  }));
}

export async function addWishlistItem(userId: string, productId: string) {
  await activeProduct(productId);

  const created = await prisma.wishlistItem.createMany({
    data: [{ userId, productId }],
    skipDuplicates: true,
  });

  if (created.count > 0) {
    await prisma.productEvent.create({
      data: {
        type: "WISHLIST_ADD",
        productId,
        userId,
        visitorId: `user:${userId}`,
        dedupeKey: `wishlist:${userId}:${productId}`,
      },
    });
  }

  return getWishlist(userId);
}

export async function removeWishlistItem(userId: string, productId: string) {
  const result = await prisma.wishlistItem.deleteMany({ where: { userId, productId } });
  if (result.count === 0) throw notFound("Wishlist item not found");

  await prisma.productEvent.create({
    data: {
      type: "WISHLIST_REMOVE",
      productId,
      userId,
      visitorId: `user:${userId}`,
    },
  });

  return getWishlist(userId);
}

export async function mergeGuestWishlist(userId: string, productIds: string[]) {
  await prisma.$transaction((tx) => mergeWishlist(tx, userId, productIds));
  return getWishlist(userId);
}
