import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Your Shopping Bag · Amaira Handcraft Creation",
  description: "Review your handmade keepsakes before checkout.",
};

export default function CartPage() {
  return <CartView />;
}
