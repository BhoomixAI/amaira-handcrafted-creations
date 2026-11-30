import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Your cart · Amaira Handcraft Creation",
  description: "Review your handmade picks before checkout.",
};

export default function CartPage() {
  return <CartView />;
}
