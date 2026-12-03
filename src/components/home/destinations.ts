import type { Category, HomeData, Product } from "@/lib/types";

export type IslandId =
  | "flower-garden"
  | "jewellery-studio"
  | "gift-village"
  | "art-craft-studio"
  | "cozy-home";

export type IslandDestination = {
  id: IslandId;
  name: string;
  subtitle: string;
  defaultCategorySlug: string;
  matchKeywords: string[];
  /** World-space anchor for the 3D island center */
  position: [number, number, number];
  /** Offset from island center for the floating circular medallion above */
  topPinOffset: [number, number, number];
  /** Offset from island center for the floating label ribbon below */
  labelOffset: [number, number, number];
  accentHex: string;
};

export const ISLAND_DESTINATIONS: IslandDestination[] = [
  {
    id: "flower-garden",
    name: "Flower Garden",
    subtitle: "Forever pipe-cleaner bouquets & stems",
    defaultCategorySlug: "flowers-and-bouquets",
    matchKeywords: ["flower", "bouquet", "bloom", "floral"],
    position: [-2.85, 1.32, -0.35],
    topPinOffset: [0, 1.38, 0.15],
    labelOffset: [0, -0.15, 0.65],
    accentHex: "#EAB7C7",
  },
  {
    id: "jewellery-studio",
    name: "Jewellery Studio",
    subtitle: "Delicate charms, clips & everyday wear",
    defaultCategorySlug: "accessories",
    matchKeywords: ["jewel", "jewelry", "jewellery", "accessor", "earring", "necklace"],
    position: [2.78, 1.38, -0.4],
    topPinOffset: [0, 1.36, 0.15],
    labelOffset: [0, -0.16, 0.65],
    accentHex: "#F2C6A0",
  },
  {
    id: "gift-village",
    name: "Gift Village",
    subtitle: "Thoughtful gift boxes & festive hampers",
    defaultCategorySlug: "gifting",
    matchKeywords: ["gift", "hamper", "festive", "box"],
    position: [0.0, 0.34, 0.58],
    topPinOffset: [0, 1.36, 0.15],
    labelOffset: [0, -0.14, 0.72],
    accentHex: "#E48AA3",
  },
  {
    id: "art-craft-studio",
    name: "Art & Craft Studio",
    subtitle: "Handcrafted keychains, charms & stationery",
    defaultCategorySlug: "keychains-and-charms",
    matchKeywords: ["art", "craft", "keychain", "charm", "stationery"],
    position: [-3.12, -0.64, 0.35],
    topPinOffset: [0, 1.28, 0.15],
    labelOffset: [0.18, -0.02, 0.68],
    accentHex: "#D9A6B0",
  },
  {
    id: "cozy-home",
    name: "Cozy Home",
    subtitle: "Evil-eye hangings & warm desk decor",
    defaultCategorySlug: "home-decor",
    matchKeywords: ["home", "decor", "cozy", "evil-eye", "candle"],
    position: [3.05, -0.58, 0.42],
    topPinOffset: [0, 1.28, 0.15],
    labelOffset: [0, -0.2, 0.68],
    accentHex: "#E8B98F",
  },
];

export function resolveDestinationCategorySlug(
  destination: IslandDestination,
  categories: Category[] | undefined,
): string {
  if (!categories || categories.length === 0) {
    return destination.defaultCategorySlug;
  }

  const exactDefault = categories.find((cat) => cat.slug === destination.defaultCategorySlug);
  const keywordMatch = categories.find((cat) => {
    const haystack = `${cat.slug} ${cat.name}`.toLowerCase();
    return destination.matchKeywords.some((kw) => haystack.includes(kw));
  });

  if (keywordMatch) return keywordMatch.slug;
  if (exactDefault) return exactDefault.slug;
  return destination.defaultCategorySlug;
}

export function resolveDestinationHref(
  destination: IslandDestination,
  categories: Category[] | undefined,
): string {
  const slug = resolveDestinationCategorySlug(destination, categories);
  return `/shop?category=${encodeURIComponent(slug)}`;
}

export type CollectionCardSpec = {
  id: "bestsellers" | "new-arrivals" | "limited-edition" | "personalized-gifts" | "meet-artists";
  title: string;
  href: string;
  imageUrl: string | null;
  alt: string;
};

function firstProductImage(products: Product[]): string | null {
  for (const product of products) {
    if (product.images[0]?.url) return product.images[0].url;
  }
  return null;
}

export function buildCollectionCards(data: HomeData | null): CollectionCardSpec[] {
  const bestImg = data ? firstProductImage(data.bestsellers) : null;
  const newImg = data ? firstProductImage(data.newArrivals) : null;
  const featuredImg = data ? firstProductImage(data.featured) : null;

  return [
    {
      id: "bestsellers",
      title: "Bestsellers",
      href: "/shop?sort=popular",
      imageUrl: bestImg,
      alt: "Handmade crochet flower bouquet bestseller",
    },
    {
      id: "new-arrivals",
      title: "New Arrivals",
      href: "/shop?sort=latest",
      imageUrl: newImg,
      alt: "Cute handmade crochet bunny new arrival",
    },
    {
      id: "limited-edition",
      title: "Limited Edition",
      href: "/shop?category=festive",
      imageUrl: featuredImg,
      alt: "Limited edition floral embroidery pendant",
    },
    {
      id: "personalized-gifts",
      title: "Personalized Gifts",
      href: "/custom",
      imageUrl: null,
      alt: "Personalized pink gift box tied with satin ribbon",
    },
    {
      id: "meet-artists",
      title: "Meet Our Artists",
      href: "/our-story#artists",
      imageUrl: null,
      alt: "Hand-painted floral ceramic mug and brushes in artisan studio",
    },
  ];
}
