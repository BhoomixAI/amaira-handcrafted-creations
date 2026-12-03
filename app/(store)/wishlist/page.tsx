import type { Metadata } from "next";
import { WishlistView } from "@/components/wishlist/wishlist-view";

export const metadata: Metadata = {
  title: "Your Keepsake Wishlist · Amaira Handcraft Creation",
  description: "Your saved handmade favourites, kept in one place.",
};

export default function WishlistPage() {
  return <WishlistView />;
}
