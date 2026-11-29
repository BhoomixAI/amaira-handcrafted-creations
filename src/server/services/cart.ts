import { randomUUID } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { getSessionUser, clearCartCookie } from "../auth/session";
import { getCartToken, setCartCookie } from "../http/cookies";
import { notFound, validationError } from "../http/errors";
import { calculatePricing, canUsePorterSameDay, type DeliveryMethod } from "../pricing";
import { prisma } from "../db";
import { mergeGuestCart } from "./auth-merge";
import { resolveCartCoupon, validateCouponCode } from "./coupons";
import { getStoreSettings } from "./settings";

type CartIdentity = {
  cartId: string;
  cartToken?: string;
  isNewToken: boolean;
  clearCartCookie: boolean;
};

async function loadCart(cartId: string) {
  return prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          variant: {
            include: {
              product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } },
            },
          },
        },
      },
    },
  });
}

type LoadedCart = NonNullable<Awaited<ReturnType<typeof loadCart>>>;

export async function resolveCart(request: NextRequest): Promise<CartIdentity> {
  const user = await getSessionUser(request);
  const cookieToken = getCartToken(request);

  if (user) {
    if (cookieToken) {
      await prisma.$transaction((tx) => mergeGuestCart(tx, cookieToken, user.id));
    }
    const cart = await prisma.cart.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });
    return {
      cartId: cart.id,
      isNewToken: false,
      clearCartCookie: Boolean(cookieToken),
    };
  }

  if (cookieToken) {
    const cart = await prisma.cart.upsert({
      where: { cartToken: cookieToken },
      update: {},
      create: { cartToken: cookieToken },
    });
    return { cartId: cart.id, cartToken: cookieToken, isNewToken: false, clearCartCookie: false };
  }

  const cartToken = randomUUID();
  const cart = await prisma.cart.create({ data: { cartToken } });
  return { cartId: cart.id, cartToken, isNewToken: true, clearCartCookie: false };
}

export function applyCartCookies(response: NextResponse, identity: CartIdentity): void {
  if (identity.isNewToken && identity.cartToken) setCartCookie(response, identity.cartToken);
  if (identity.clearCartCookie) clearCartCookie(response);
}

export function serializeCart(cart: LoadedCart) {
  let subtotalPaise = 0;
  let clamped = false;

  const items = cart.items.map((item) => {
    const unitPricePaise = item.variant.priceOverride ?? item.variant.product.basePrice;
    const maxQuantity = Math.max(0, item.variant.stock);
    const quantity = Math.min(Math.max(0, item.quantity), maxQuantity);
    if (quantity !== item.quantity) clamped = true;
    const lineTotalPaise = unitPricePaise * quantity;
    subtotalPaise += lineTotalPaise;

    return {
      id: item.id,
      productId: item.variant.productId,
      productName: item.variant.product.name,
      productSlug: item.variant.product.slug,
      variantId: item.variantId,
      variantName: item.variant.name,
      imageUrl: item.variant.product.images[0]?.url ?? null,
      unitPricePaise,
      quantity,
      requestedQuantity: item.quantity,
      maxQuantity,
      lineTotalPaise,
      clamped: quantity !== item.quantity,
    };
  });

  return {
    id: cart.id,
    couponCode: cart.couponCode,
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalPaise,
    clamped,
  };
}

export async function getCart(cartId: string) {
  const cart = await loadCart(cartId);
  if (!cart) throw notFound("Cart not found");
  return serializeCart(cart);
}

async function getActiveVariant(variantId: string) {
  const variant = await prisma.productVariant.findFirst({
    where: { id: variantId, isActive: true, product: { isActive: true } },
    include: { product: true },
  });
  if (!variant) throw validationError("Variant is not available");
  return variant;
}

export async function addCartItem(cartId: string, variantId: string, quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    throw validationError("Quantity must be between 1 and 100");
  }

  const variant = await getActiveVariant(variantId);
  if (variant.stock <= 0) throw validationError("This variant is out of stock");

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId, variantId } },
  });
  const nextQuantity = Math.min((existing?.quantity ?? 0) + quantity, variant.stock);

  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    update: { quantity: nextQuantity },
    create: { cartId, variantId, quantity: nextQuantity },
  });

  return getCart(cartId);
}

export async function setCartItemQuantity(cartId: string, itemId: string, quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
    throw validationError("Quantity must be between 1 and 100");
  }

  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId } });
  if (!item) throw notFound("Cart item not found");

  const variant = await getActiveVariant(item.variantId);
  if (variant.stock <= 0) throw validationError("This variant is out of stock");

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity: Math.min(quantity, variant.stock) },
  });
  return getCart(cartId);
}

export async function removeCartItem(cartId: string, itemId: string) {
  const result = await prisma.cartItem.deleteMany({ where: { id: itemId, cartId } });
  if (result.count === 0) throw notFound("Cart item not found");
  return getCart(cartId);
}

export async function setCartCoupon(cartId: string, code: string, userId?: string | null) {
  const cart = await getCart(cartId);
  const coupon = await validateCouponCode(code, cart.subtotalPaise, userId);
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: coupon.code } });
  return coupon;
}

export async function clearCartCoupon(cartId: string) {
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: null } });
  return getCart(cartId);
}

export async function getCartQuote(
  cartId: string,
  deliveryMethod: DeliveryMethod,
  pincode?: string,
  userId?: string | null,
) {
  const cart = await getCart(cartId);
  const settings = await getStoreSettings();

  if (deliveryMethod === "PORTER_SAME_DAY") {
    const allowed = pincode
      ? canUsePorterSameDay(pincode, settings.porterAllowedPincodePrefixes)
      : false;
    if (!allowed) throw validationError("Same-day delivery is not available for this PIN code");
  }

  const coupon = await resolveCartCoupon(cart.couponCode, cart.subtotalPaise, userId);
  const pricing = calculatePricing({
    subtotalPaise: cart.subtotalPaise,
    coupon,
    deliveryMethod,
    settings: {
      standardFeePaise: settings.standardFee,
      porterSameDayFeePaise: settings.porterSameDayFee,
      freeStandardAbovePaise: settings.freeStandardDeliveryAbove,
    },
  });

  return {
    ...cart,
    deliveryMethod,
    coupon,
    pricing,
  };
}
