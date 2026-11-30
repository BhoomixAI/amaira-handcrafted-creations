"use client";

import { ToastProvider } from "@/components/providers/toast";
import { AuthProvider } from "@/components/providers/auth";
import { WishlistProvider } from "@/components/providers/wishlist";
import { CartProvider } from "@/components/providers/cart";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>{children}</CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
