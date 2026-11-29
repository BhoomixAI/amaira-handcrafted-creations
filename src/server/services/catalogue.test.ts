import { describe, expect, it } from "vitest";
import {
  buildProductWhere,
  popularityScore,
  sortProducts,
  type PopularityCounts,
} from "./catalogue";

type CatalogueProduct = Parameters<typeof sortProducts>[0][number];

const counts: PopularityCounts = {
  sales: new Map([["a", 2]]),
  wishlists: new Map([["a", 3]]),
  views: new Map([["a", 4]]),
};

function product(id: string, price: number, createdAt: string) {
  return {
    id,
    basePrice: price,
    createdAt: new Date(createdAt),
    categoryId: "cat-1",
  } as unknown as CatalogueProduct;
}

describe("catalogue query building", () => {
  it("always limits catalogue queries to active products", () => {
    expect(buildProductWhere({ sort: "latest" })).toMatchObject({ isActive: true });
  });

  it("applies category, search, price and stock filters", () => {
    const where = buildProductWhere({
      sort: "popular",
      category: "flowers",
      q: "tulip",
      minPrice: 10000,
      maxPrice: 50000,
      inStock: true,
    });

    expect(where.category).toMatchObject({ slug: "flowers", isActive: true });
    expect(where.OR).toHaveLength(4);
    expect(where.basePrice).toMatchObject({ gte: 10000, lte: 50000 });
    expect(where.variants).toMatchObject({ some: { stock: { gt: 0 } } });
  });
});

describe("popularity", () => {
  it("weights sales, wishlists and views", () => {
    expect(popularityScore("a", counts)).toBe(18);
    expect(popularityScore("b", counts)).toBe(0);
  });

  it("sorts by price, latest and popularity", () => {
    const products = [
      product("a", 30000, "2026-01-01"),
      product("b", 10000, "2026-02-01"),
      product("c", 20000, "2026-03-01"),
    ];

    expect(sortProducts(products, "price_asc", counts).map((p) => p.id)).toEqual(["b", "c", "a"]);
    expect(sortProducts(products, "price_desc", counts).map((p) => p.id)).toEqual(["a", "c", "b"]);
    expect(sortProducts(products, "latest", counts).map((p) => p.id)).toEqual(["c", "b", "a"]);
    expect(sortProducts(products, "popular", counts).map((p) => p.id)).toEqual(["a", "c", "b"]);
  });
});
