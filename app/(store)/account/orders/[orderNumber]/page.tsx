import type { Metadata } from "next";
import { AccountOrderView } from "@/components/account/account-order-view";

export const metadata: Metadata = {
  title: "Order details · Amaira Handcraft Creation",
  description: "View your order and follow its progress.",
};

export default async function AccountOrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return <AccountOrderView orderNumber={orderNumber.toUpperCase()} />;
}
