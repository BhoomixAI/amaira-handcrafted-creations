"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { REFRESH_EVENT } from "@/lib/events";
import type { Cart, CartQuote, CartResponse, Coupon, DeliveryMethod } from "@/lib/types";

type CartContextValue = {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  itemCount: number;
  refresh: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<Coupon>;
  removeCoupon: () => Promise<void>;
  quote: (deliveryMethod: DeliveryMethod, pincode?: string) => Promise<CartQuote>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<CartResponse>("/api/cart");
      setCart(result.cart);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial cart load
    void refresh();
    const handler = () => void refresh();
    window.addEventListener(REFRESH_EVENT, handler);
    return () => window.removeEventListener(REFRESH_EVENT, handler);
  }, [refresh]);

  const addItem = useCallback(async (variantId: string, quantity = 1) => {
    const result = await api.post<{ cart: Cart }>("/api/cart/items", { variantId, quantity });
    setCart(result.cart);
  }, []);

  const setQuantity = useCallback(async (itemId: string, quantity: number) => {
    const result = await api.patch<{ cart: Cart }>(`/api/cart/items/${itemId}`, { quantity });
    setCart(result.cart);
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    const result = await api.delete<{ cart: Cart }>(`/api/cart/items/${itemId}`);
    setCart(result.cart);
  }, []);

  const applyCoupon = useCallback(async (code: string) => {
    const result = await api.post<{ coupon: Coupon }>("/api/cart/coupon", { code });
    setCart((current) => (current ? { ...current, couponCode: result.coupon.code } : current));
    return result.coupon;
  }, []);

  const removeCoupon = useCallback(async () => {
    const result = await api.delete<{ cart: Cart }>("/api/cart/coupon");
    setCart(result.cart);
  }, []);

  const quote = useCallback(async (deliveryMethod: DeliveryMethod, pincode?: string) => {
    const result = await api.post<{ quote: CartQuote }>("/api/cart/quote", {
      deliveryMethod,
      pincode,
    });
    return result.quote;
  }, []);

  const itemCount = cart?.itemCount ?? 0;

  const value = useMemo(
    () => ({
      cart,
      loading,
      error,
      itemCount,
      refresh,
      addItem,
      setQuantity,
      removeItem,
      applyCoupon,
      removeCoupon,
      quote,
    }),
    [
      cart,
      loading,
      error,
      itemCount,
      refresh,
      addItem,
      setQuantity,
      removeItem,
      applyCoupon,
      removeCoupon,
      quote,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
