import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopSkeleton, ShopView } from "@/components/shop/shop-view";

export const metadata: Metadata = {
  title: "Shop handmade gifts · Amaira Handcraft Creation",
  description:
    "Browse handmade pipe-cleaner flowers, keychains, charms, evil-eye hangings, decor, festive gifts and more. Made in Delhi, delivered same-day within Delhi.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopView />
    </Suspense>
  );
}
