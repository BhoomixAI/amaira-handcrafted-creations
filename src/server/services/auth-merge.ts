import { Prisma } from "../../generated/prisma/client";

export async function mergeGuestCart(
  tx: Prisma.TransactionClient,
  cartToken: string | undefined,
  userId: string,
): Promise<void> {
  if (!cartToken || cartToken.length > 100) return;

  const guestCart = await tx.cart.findUnique({
    where: { cartToken },
    include: { items: true },
  });
  if (!guestCart || guestCart.userId) return;

  const userCart = await tx.cart.findUnique({ where: { userId } });
  if (!userCart) {
    await tx.cart.update({ where: { id: guestCart.id }, data: { userId } });
    return;
  }

  for (const item of guestCart.items) {
    const existing = await tx.cartItem.findUnique({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
    });

    if (existing) {
      await tx.cartItem.update({
        where: { id: existing.id },
        data: { quantity: { increment: item.quantity } },
      });
    } else {
      await tx.cartItem.create({
        data: {
          cartId: userCart.id,
          variantId: item.variantId,
          quantity: item.quantity,
        },
      });
    }
  }

  await tx.cart.delete({ where: { id: guestCart.id } });
}

export async function mergeWishlist(
  tx: Prisma.TransactionClient,
  userId: string,
  productIds: string[],
): Promise<void> {
  if (productIds.length === 0) return;

  const ids = [...new Set(productIds)].slice(0, 100);
  const validProducts = await tx.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true },
  });
  if (validProducts.length === 0) return;

  const existing = await tx.wishlistItem.findMany({
    where: { userId, productId: { in: validProducts.map((p) => p.id) } },
    select: { productId: true },
  });
  const existingIds = new Set(existing.map((item) => item.productId));
  const newIds = validProducts.map((p) => p.id).filter((id) => !existingIds.has(id));
  if (newIds.length === 0) return;

  await tx.wishlistItem.createMany({
    data: newIds.map((productId) => ({ userId, productId })),
    skipDuplicates: true,
  });
  await tx.productEvent.createMany({
    data: newIds.map((productId) => ({
      type: "WISHLIST_ADD",
      productId,
      visitorId: `user:${userId}`,
    })),
  });
}
