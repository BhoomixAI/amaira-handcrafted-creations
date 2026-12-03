import type { Metadata } from "next";
import { CustomGiftsView } from "@/components/custom-gifts/custom-gifts-view";

export const metadata: Metadata = {
  title: "Custom Gifts Atelier · Amaira Handcraft Creation",
  description: "Dream up a bespoke handmade bouquet, keepsake or wax-sealed gift with Amaira’s Delhi atelier.",
};

export default function CustomGiftsPage() {
  return <CustomGiftsView />;
}
