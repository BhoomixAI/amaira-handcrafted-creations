import type { Metadata } from "next";
import { ProductView } from "@/components/product/product-view";

export const metadata: Metadata = {
  title: "Product · Amaira Handcraft Creation",
  description: "Handmade gifts and little finds, made with love in Delhi.",
};

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductView slug={slug} />;
}
