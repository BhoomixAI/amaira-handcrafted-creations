import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { getEnv } from "../src/server/env";
import { toPaise } from "../src/server/money";

const env = getEnv();
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const categories = [
  {
    name: "Flowers & Bouquets",
    slug: "flowers-and-bouquets",
    description: "Forever flowers and hand-tied bouquets",
    sortOrder: 1,
  },
  {
    name: "Evil Eye",
    slug: "evil-eye",
    description: "Protective charms for homes and cars",
    sortOrder: 2,
  },
  {
    name: "Keychains & Charms",
    slug: "keychains-and-charms",
    description: "Little handmade companions for keys and bags",
    sortOrder: 3,
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Cute everyday wear",
    sortOrder: 4,
  },
  {
    name: "Festive",
    slug: "festive",
    description: "Seasonal gifts and decor",
    sortOrder: 5,
  },
  {
    name: "Stationery",
    slug: "stationery",
    description: "Notebooks and paper goods",
    sortOrder: 6,
  },
  {
    name: "Home Decor",
    slug: "home-decor",
    description: "Small joys for your space",
    sortOrder: 7,
  },
  {
    name: "Gifting",
    slug: "gifting",
    description: "Thoughtful gifts and gift boxes",
    sortOrder: 8,
  },
];

type DemoVariant = { name: string; colour?: string; stock: number };

type DemoProduct = {
  name: string;
  slug: string;
  categorySlug: string;
  description: string;
  priceRupees: number;
  variants: DemoVariant[];
  prepTime: string;
  isCustomisable: boolean;
  isHandmade: boolean;
  isFeatured?: boolean;
  isBestseller?: boolean;
  tags: string[];
};

const products: DemoProduct[] = [
  {
    name: "[DEMO] Pipe-cleaner tulip bouquet",
    slug: "demo-pipe-cleaner-tulip-bouquet",
    categorySlug: "flowers-and-bouquets",
    description:
      "Hand-twisted tulips that never wilt, wrapped in tissue and ribbon. Pick a colour mix here, or describe your own in the order note.",
    priceRupees: 450,
    variants: [
      { name: "Pink", colour: "Pink", stock: 3 },
      { name: "White", colour: "White", stock: 2 },
      { name: "Lilac", colour: "Lilac", stock: 2 },
      { name: "Yellow", colour: "Yellow", stock: 1 },
    ],
    prepTime: "1–2 days",
    isCustomisable: true,
    isHandmade: true,
    isFeatured: true,
    isBestseller: true,
    tags: ["flowers", "bouquet", "handmade", "customisable"],
  },
  {
    name: "[DEMO] Single sunflower stem",
    slug: "demo-single-sunflower-stem",
    categorySlug: "flowers-and-bouquets",
    description:
      "One bright sunflower on a wrapped stem. A small hello for desks, cars and lockers.",
    priceRupees: 120,
    variants: [{ name: "Default", stock: 25 }],
    prepTime: "Ready to ship",
    isCustomisable: false,
    isHandmade: true,
    isBestseller: true,
    tags: ["flowers", "stem", "desk"],
  },
  {
    name: "[DEMO] Evil-eye wall hanging",
    slug: "demo-evil-eye-wall-hanging",
    categorySlug: "evil-eye",
    description: "A beaded evil-eye hanging with tassels for doorways, cars and new homes.",
    priceRupees: 350,
    variants: [
      { name: "Blue", colour: "Blue", stock: 3 },
      { name: "Pastel", colour: "Pastel", stock: 2 },
    ],
    prepTime: "Ready to ship",
    isCustomisable: false,
    isHandmade: true,
    isFeatured: true,
    tags: ["evil-eye", "home", "hanging"],
  },
  {
    name: "[DEMO] Strawberry charm keychain",
    slug: "demo-strawberry-charm-keychain",
    categorySlug: "keychains-and-charms",
    description: "A tiny handmade strawberry for keys, bags and pencil cases.",
    priceRupees: 150,
    variants: [{ name: "Default", stock: 14 }],
    prepTime: "Ready to ship",
    isCustomisable: false,
    isHandmade: true,
    isBestseller: true,
    tags: ["keychain", "charm", "strawberry"],
  },
  {
    name: "[DEMO] Initial letter keychain",
    slug: "demo-initial-letter-keychain",
    categorySlug: "keychains-and-charms",
    description:
      "Your initial, handmade with a little charm. Tell us the letter in the order note.",
    priceRupees: 180,
    variants: [
      { name: "Lilac", colour: "Lilac", stock: 8 },
      { name: "Pink", colour: "Pink", stock: 7 },
      { name: "Mint", colour: "Mint", stock: 5 },
    ],
    prepTime: "2–3 days",
    isCustomisable: true,
    isHandmade: true,
    isBestseller: true,
    tags: ["keychain", "initial", "customisable"],
  },
  {
    name: "[DEMO] Daisy hair clips, set of 2",
    slug: "demo-daisy-hair-clips-set-of-2",
    categorySlug: "accessories",
    description: "Two daisy snap clips for everyday cute.",
    priceRupees: 199,
    variants: [
      { name: "White", colour: "White", stock: 6 },
      { name: "Yellow", colour: "Yellow", stock: 5 },
    ],
    prepTime: "Ready to ship",
    isCustomisable: false,
    isHandmade: true,
    tags: ["hair", "clips", "accessories"],
  },
  {
    name: "[DEMO] Diwali diya gift hamper",
    slug: "demo-diwali-diya-gift-hamper",
    categorySlug: "festive",
    description: "A festive hamper with diyas, a mini bouquet and a handwritten note. Seasonal.",
    priceRupees: 899,
    variants: [{ name: "Default", stock: 3 }],
    prepTime: "2–3 days",
    isCustomisable: true,
    isHandmade: true,
    isFeatured: true,
    tags: ["diwali", "hamper", "festive", "gift"],
  },
  {
    name: "[DEMO] Pastel notebook set",
    slug: "demo-pastel-notebook-set",
    categorySlug: "stationery",
    description: "Three pastel notebooks for lists, journals and doodles.",
    priceRupees: 249,
    variants: [{ name: "Default", stock: 0 }],
    prepTime: "Ready to ship",
    isCustomisable: false,
    isHandmade: false,
    tags: ["notebook", "stationery", "pastel"],
  },
  {
    name: "[DEMO] Potted tulip desk decor",
    slug: "demo-potted-tulip-desk-decor",
    categorySlug: "home-decor",
    description: "A forever-tulip in a small pot. No watering, ever.",
    priceRupees: 399,
    variants: [
      { name: "Pink", colour: "Pink", stock: 3 },
      { name: "Peach", colour: "Peach", stock: 3 },
    ],
    prepTime: "1 day",
    isCustomisable: false,
    isHandmade: true,
    isFeatured: true,
    tags: ["home-decor", "tulip", "desk"],
  },
  {
    name: "[DEMO] Build-your-own gift box",
    slug: "demo-build-your-own-gift-box",
    categorySlug: "gifting",
    description:
      "Pick a bouquet, a charm and a card, and we pack it beautifully. Starting price shown.",
    priceRupees: 599,
    variants: [{ name: "Default", stock: 10 }],
    prepTime: "2–4 days",
    isCustomisable: true,
    isHandmade: true,
    tags: ["gift", "gift-box", "customisable"],
  },
];

async function main(): Promise<void> {
  console.log("Seeding clearly labelled demo data. Replace before go-live.");

  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: { role: "ADMIN", name: "Amaira Owner", passwordHash },
    create: {
      email: env.ADMIN_EMAIL,
      name: "Amaira Owner",
      role: "ADMIN",
      passwordHash,
    },
  });

  await prisma.storeSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  await prisma.orderNumberSequence.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  await prisma.customRequestNumberSequence.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    categoryIds.set(category.slug, row.id);
  }

  for (const product of products) {
    const categoryId = categoryIds.get(product.categorySlug);
    if (!categoryId) throw new Error(`Missing category: ${product.categorySlug}`);

    const row = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        categoryId,
        basePrice: toPaise(product.priceRupees),
        isHandmade: product.isHandmade,
        isCustomisable: product.isCustomisable,
        prepTime: product.prepTime,
        isFeatured: product.isFeatured ?? false,
        isBestseller: product.isBestseller ?? false,
        tags: product.tags,
      },
    });

    for (const [index, variant] of product.variants.entries()) {
      await prisma.productVariant.upsert({
        where: { sku: `DEMO-${product.slug.toUpperCase()}-${index + 1}` },
        update: {},
        create: {
          productId: row.id,
          name: variant.name,
          colour: variant.colour,
          sku: `DEMO-${product.slug.toUpperCase()}-${index + 1}`,
          stock: variant.stock,
        },
      });
    }
  }

  await prisma.coupon.upsert({
    where: { code: "HAPPY10" },
    update: {},
    create: {
      code: "HAPPY10",
      description: "Demo coupon from the prototype. Change or remove before go-live.",
      type: "PERCENT",
      value: 1000,
      isActive: true,
    },
  });

  console.log("Demo seed complete.");
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
