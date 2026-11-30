import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout · Amaira Handcraft Creation",
  description: "Delivery address, delivery method and payment for your handmade order.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}
