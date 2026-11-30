import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmationView } from "@/components/orders/order-confirmation-view";

export const metadata: Metadata = {
  title: "Order confirmation · Amaira Handcraft Creation",
  description: "Your handmade order is placed.",
};

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return (
    <Suspense fallback={null}>
      <OrderConfirmationView orderNumber={orderNumber.toUpperCase()} />
    </Suspense>
  );
}
