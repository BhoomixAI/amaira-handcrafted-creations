"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { REFRESH_EVENT } from "@/lib/events";
import {
  readGuestWishlist,
  writeGuestWishlist,
  type GuestWishlistItem,
} from "@/lib/wishlist-storage";
import type { WishlistEntry } from "@/lib/types";
import { useAuth } from "./auth";

export type WishlistProductInput = {
  id: string;
  name: string;
  slug: string;
  pricePaise: number;
  imageUrl: string | null;
};

export type WishlistDisplayItem = {
  productId: string;
  slug: string;
  name: string;
  pricePaise: number;
  imageUrl: string | null;
  isActive: boolean;
  addedAt: string;
};

type WishlistContextValue = {
  ids: Set<string>;
  items: WishlistDisplayItem[];
  loading: boolean;
  isSaved: (productId: string) => boolean;
  toggle: (product: WishlistProductInput) => Promise<boolean>;
  refresh: () => Promise<void>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const [guest, setGuest] = useState<GuestWishlistItem[]>([]);
  const [serverItems, setServerItems] = useState<WishlistEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const loadGuest = useCallback(() => {
    setGuest(readGuestWishlist());
  }, []);

  const loadServer = useCallback(async () => {
    if (!user) {
      setServerItems([]);
      return;
    }
    setLoading(true);
    try {
      const result = await api.get<{ items: WishlistEntry[] }>("/api/me/wishlist");
      setServerItems(result.items);
    } catch {
      setServerItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate guest wishlist once from localStorage
    loadGuest();
    const handler = () => loadGuest();
    window.addEventListener(REFRESH_EVENT, handler);
    return () => window.removeEventListener(REFRESH_EVENT, handler);
  }, [loadGuest]);

  useEffect(() => {
    if (!ready) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync server wishlist when auth resolves
    void loadServer();
    const handler = () => void loadServer();
    window.addEventListener(REFRESH_EVENT, handler);
    return () => window.removeEventListener(REFRESH_EVENT, handler);
  }, [ready, loadServer]);

  const items = useMemo<WishlistDisplayItem[]>(() => {
    if (user) {
      return serverItems.map((item) => ({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        pricePaise: item.basePricePaise,
        imageUrl: item.imageUrl,
        isActive: item.isActive,
        addedAt: item.addedAt,
      }));
    }
    return guest.map((item) => ({
      productId: item.id,
      slug: item.slug,
      name: item.name,
      pricePaise: item.price,
      imageUrl: item.imageUrl,
      isActive: true,
      addedAt: "",
    }));
  }, [user, serverItems, guest]);

  const ids = useMemo(() => new Set(items.map((item) => item.productId)), [items]);

  const toggle = useCallback(
    async (product: WishlistProductInput) => {
      const saved = user
        ? serverItems.some((item) => item.productId === product.id)
        : guest.some((item) => item.id === product.id);

      if (user) {
        const result = saved
          ? await api.delete<{ items: WishlistEntry[] }>(
              `/api/me/wishlist?productId=${encodeURIComponent(product.id)}`,
            )
          : await api.post<{ items: WishlistEntry[] }>("/api/me/wishlist", {
              productId: product.id,
            });
        setServerItems(result.items);
        return !saved;
      }

      const next = saved
        ? guest.filter((item) => item.id !== product.id)
        : [
            {
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.pricePaise,
              imageUrl: product.imageUrl,
            },
            ...guest,
          ];
      writeGuestWishlist(next);
      setGuest(next);
      return !saved;
    },
    [user, serverItems, guest],
  );

  const refresh = useCallback(async () => {
    loadGuest();
    await loadServer();
  }, [loadGuest, loadServer]);

  const value = useMemo(
    () => ({
      ids,
      items,
      loading,
      isSaved: (productId: string) => ids.has(productId),
      toggle,
      refresh,
    }),
    [ids, items, loading, toggle, refresh],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within WishlistProvider");
  return context;
}
