import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";

export const metadata: Metadata = {
  title: "My account · Amaira Handcraft Creation",
  description: "Your orders, saved addresses and account details.",
};

export default function AccountPage() {
  return <AccountView />;
}
