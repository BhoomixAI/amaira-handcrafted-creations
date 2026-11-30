export type GuestWishlistItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  category?: string;
};

const KEY = "ahc_guest_wishlist";

export function readGuestWishlist(): GuestWishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestWishlistItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as GuestWishlistItem).id === "string" &&
        typeof (item as GuestWishlistItem).slug === "string",
    );
  } catch {
    return [];
  }
}

export function writeGuestWishlist(items: GuestWishlistItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
}
