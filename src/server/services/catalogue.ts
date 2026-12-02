import { Prisma } from "../../generated/prisma/client";
import { paginated, type Pagination } from "../http/pagination";
import { notFound } from "../http/errors";
import { prisma } from "../db";
import { getFeaturedCoupon } from "./coupons";
import { getStoreSettings } from "./settings";

export const POPULARITY_WEIGHTS = { sale: 4, wishlist: 2, view: 1 } as const;
export const VIEW_WINDOW_DAYS = 30;

export function viewDedupeKey(visitorId: string, date: Date = new Date()): string {
  const day = date.toISOString().slice(0, 10);
  return `view:${visitorId}:${day}`;
}

export type ProductFilters = {
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort: "popular" | "latest" | "price_asc" | "price_desc";
};

type CatalogueProduct = Prisma.ProductGetPayload<{
  include: {
    category: true;
    images: true;
    variants: true;
    _count: { select: { wishlistItems: true } };
  };
}>;

export type PopularityCounts = {
  sales: Map<string, number>;
  wishlists: Map<string, number>;
  views: Map<string, number>;
};

const catalogueInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: { where: { isActive: true }, orderBy: { name: "asc" as const } },
  _count: { select: { wishlistItems: true } },
} satisfies Prisma.ProductInclude;

export function buildProductWhere(filters: ProductFilters): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (filters.category) {
    where.category = { slug: filters.category, isActive: true };
  }

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { tags: { has: filters.q } },
      { category: { name: { contains: filters.q, mode: "insensitive" } } },
    ];
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.basePrice = {
      gte: filters.minPrice,
      lte: filters.maxPrice,
    };
  }

  if (filters.inStock !== undefined) {
    where.variants = {
      some: { isActive: true, stock: { gt: 0 } },
    };
  }

  return where;
}

export function popularityScore(productId: string, counts: PopularityCounts): number {
  return (
    (counts.sales.get(productId) ?? 0) * POPULARITY_WEIGHTS.sale +
    (counts.wishlists.get(productId) ?? 0) * POPULARITY_WEIGHTS.wishlist +
    (counts.views.get(productId) ?? 0) * POPULARITY_WEIGHTS.view
  );
}

export function sortProducts(
  products: CatalogueProduct[],
  sort: ProductFilters["sort"],
  counts: PopularityCounts,
): CatalogueProduct[] {
  return [...products].sort((a, b) => {
    if (sort === "price_asc") return a.basePrice - b.basePrice;
    if (sort === "price_desc") return b.basePrice - a.basePrice;
    if (sort === "latest") return b.createdAt.getTime() - a.createdAt.getTime();

    const diff = popularityScore(b.id, counts) - popularityScore(a.id, counts);
    return diff !== 0 ? diff : b.createdAt.getTime() - a.createdAt.getTime();
  });
}

export function serializeProduct(product: CatalogueProduct, popularityScoreValue?: number) {
  const price = (variant: CatalogueProduct["variants"][number]) =>
    variant.priceOverride ?? product.basePrice;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.basePrice,
    compareAtPrice: product.compareAtPrice,
    category: {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
    },
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
      sortOrder: image.sortOrder,
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      colour: variant.colour,
      size: variant.size,
      price: price(variant),
      stock: variant.stock,
      inStock: variant.stock > 0,
    })),
    inStock: product.variants.some((variant) => variant.stock > 0),
    wishlistCount: product._count.wishlistItems,
    isHandmade: product.isHandmade,
    isCustomisable: product.isCustomisable,
    isFeatured: product.isFeatured,
    isBestseller: product.isBestseller,
    prepTime: product.prepTime,
    tags: product.tags,
    popularityScore: popularityScoreValue,
    createdAt: product.createdAt,
  };
}

async function fetchProducts(where: Prisma.ProductWhereInput): Promise<CatalogueProduct[]> {
  return prisma.product.findMany({ where, include: catalogueInclude });
}

export async function getPopularityCounts(): Promise<PopularityCounts> {
  const since = new Date(Date.now() - VIEW_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const [sales, wishlists, views] = await Promise.all([
    prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        productId: { not: null },
        order: { placedAt: { gte: since }, status: { not: "CANCELLED" } },
      },
      _sum: { quantity: true },
    }),
    prisma.wishlistItem.groupBy({
      by: ["productId"],
      _count: { _all: true },
    }),
    prisma.productEvent.groupBy({
      by: ["productId"],
      where: { type: "VIEW", createdAt: { gte: since } },
      _count: { _all: true },
    }),
  ]);

  return {
    sales: new Map(
      sales.flatMap((row) => (row.productId ? [[row.productId, row._sum.quantity ?? 0]] : [])),
    ),
    wishlists: new Map(wishlists.map((row) => [row.productId, row._count._all])),
    views: new Map(views.map((row) => [row.productId, row._count._all])),
  };
}

export async function listProducts(filters: ProductFilters, pagination: Pagination) {
  const products = await fetchProducts(buildProductWhere(filters));
  const counts = await getPopularityCounts();
  const sorted = sortProducts(products, filters.sort, counts);
  const total = sorted.length;
  const page = sorted.slice(
    (pagination.page - 1) * pagination.limit,
    pagination.page * pagination.limit,
  );

  return paginated(
    page.map((product) => serializeProduct(product, popularityScore(product.id, counts))),
    total,
    pagination,
  );
}

export async function getCategories() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    sortOrder: category.sortOrder,
    productCount: category._count.products,
  }));
}

export async function recordProductView(productId: string, visitorId: string): Promise<void> {
  try {
    await prisma.productEvent.create({
      data: {
        productId,
        type: "VIEW",
        visitorId,
        dedupeKey: viewDedupeKey(visitorId),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return;
    throw error;
  }
}

async function getRelatedProducts(product: CatalogueProduct, counts: PopularityCounts) {
  const candidates = await fetchProducts({
    isActive: true,
    id: { not: product.id },
  });

  return sortProducts(candidates, "popular", counts)
    .sort(
      (a, b) =>
        Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId),
    )
    .slice(0, 4)
    .map((candidate) => serializeProduct(candidate, popularityScore(candidate.id, counts)));
}

export async function getProductBySlug(slug: string, visitorId?: string) {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: catalogueInclude,
  });

  if (!product) throw notFound("Product not found");

  if (visitorId) await recordProductView(product.id, visitorId);
  const counts = await getPopularityCounts();
  const reviews = await prisma.review.findMany({
    where: { productId: product.id, isPublished: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return {
    product: serializeProduct(product, popularityScore(product.id, counts)),
    related: await getRelatedProducts(product, counts),
    reviews: reviews.map((review) => ({
      id: review.id,
      name: review.name,
      text: review.text,
      rating: review.rating,
      source: review.source,
      createdAt: review.createdAt,
    })),
  };
}

export async function getHome() {
  const settings = await getStoreSettings();
  const featuredCoupon = await getFeaturedCoupon(settings.featuredCouponCode);
  const [featured, bestsellers, newArrivals, counts, categories, reviews] = await Promise.all([
    fetchProducts({ isActive: true, isFeatured: true }),
    fetchProducts({ isActive: true, isBestseller: true }),
    fetchProducts({ isActive: true }),
    getPopularityCounts(),
    getCategories(),
    prisma.review.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const serialise = (product: CatalogueProduct) =>
    serializeProduct(product, popularityScore(product.id, counts));

  return {
    featured: sortProducts(featured, "popular", counts).slice(0, 8).map(serialise),
    bestsellers: sortProducts(bestsellers, "popular", counts).slice(0, 8).map(serialise),
    newArrivals: sortProducts(newArrivals, "latest", counts).slice(0, 8).map(serialise),
    featuredCoupon,
    categories,
    reviews: reviews.map((review) => ({
      id: review.id,
      name: review.name,
      text: review.text,
      rating: review.rating,
      source: review.source,
      createdAt: review.createdAt,
    })),
  };
}
