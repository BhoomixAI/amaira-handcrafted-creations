"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { buildQuery } from "@/lib/api";
import type { Category, ProductListResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, ButtonLink, Card, ErrorState, Skeleton } from "@/components/ui";
import { ProductCard, ProductGridSkeleton } from "@/components/product-card";
import styles from "./shop.module.css";

const PAGE_SIZE = 12;
const SORTS = ["popular", "latest", "price_asc", "price_desc"] as const;
type Sort = (typeof SORTS)[number];

const SORT_LABELS: Record<Sort, string> = {
  popular: "Sort: Most popular",
  latest: "Sort: Latest arrivals",
  price_asc: "Sort: Price, low to high",
  price_desc: "Sort: Price, high to low",
};

const MAX_PRICES = [
  { value: "", label: "Any price" },
  { value: "300", label: "Under ₹300" },
  { value: "500", label: "Under ₹500" },
  { value: "1000", label: "Under ₹1,000" },
];

function parseSort(value: string | null): Sort {
  return SORTS.includes(value as Sort) ? (value as Sort) : "popular";
}

export function ShopView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const sort = parseSort(params.get("sort"));
  const maxPriceParam = params.get("maxPrice") ?? "";
  const minPriceParam = params.get("minPrice") ?? "";
  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);

  const hasFilters = Boolean(q || category || maxPriceParam || minPriceParam || page > 1);
  const query = buildQuery({
    category: category || undefined,
    q: q || undefined,
    minPrice: minPriceParam || undefined,
    maxPrice: maxPriceParam || undefined,
    sort,
    page,
    limit: PAGE_SIZE,
  });

  const products = useApi<ProductListResponse>(`/api/products${query}`);
  const categories = useApi<Category[]>("/api/categories");

  function update(values: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    if (!("page" in values)) next.delete("page");
    const search = next.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  }

  function clearFilters() {
    router.replace(pathname, { scroll: false });
  }

  function goToPage(target: number) {
    update({ page: target > 1 ? String(target) : null });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const selectedCategory = categories.data?.find((item) => item.slug === category);
  const meta = products.data?.meta;
  const countText = selectedCategory
    ? `${selectedCategory.name} · ${meta ? `${meta.total} ${meta.total === 1 ? "piece" : "pieces"}` : "loading…"}`
    : meta
      ? `${meta.total} ${meta.total === 1 ? "piece" : "pieces"}`
      : "Loading…";

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 56 }}>
      <div className={styles.head}>
        <h1 className="page-title">Shop</h1>
        <span className={styles.count}>{countText}</span>
      </div>

      <div className={styles.controls}>
        <form
          className={styles.searchBox}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("q");
            update({ q: typeof value === "string" ? value.trim() : null });
          }}
        >
          <label htmlFor="shop-search" className="visually-hidden">
            Search products
          </label>
          <input
            id="shop-search"
            key={q}
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search bouquets, keychains, evil-eye…"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <label className={styles.selectBox}>
          <span className="visually-hidden">Maximum price</span>
          <select
            value={maxPriceParam}
            onChange={(event) => update({ maxPrice: event.target.value })}
          >
            {MAX_PRICES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.selectBox}>
          <span className="visually-hidden">Sort by</span>
          <select
            value={sort}
            onChange={(event) =>
              update({ sort: event.target.value === "popular" ? null : event.target.value })
            }
          >
            {SORTS.map((value) => (
              <option key={value} value={value}>
                {SORT_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.chips} role="group" aria-label="Category">
        <button
          type="button"
          className={`${styles.chip} ${!category ? styles.chipActive : ""}`}
          aria-pressed={!category}
          onClick={() => update({ category: null })}
        >
          All
        </button>
        {(categories.data ?? []).map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.chip} ${category === item.slug ? styles.chipActive : ""}`}
            aria-pressed={category === item.slug}
            onClick={() => update({ category: item.slug })}
          >
            {item.name}
          </button>
        ))}
      </div>

      {hasFilters ? (
        <div className={styles.filterNote}>
          <span>Filters applied</span>
          <Button variant="quiet" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : null}

      {products.loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.error ? (
        <ErrorState message={products.error} onRetry={products.refresh} />
      ) : !products.data || products.data.data.length === 0 ? (
        <Card className={styles.empty}>
          <p className="section-title" style={{ fontSize: 24 }}>
            Nothing matches those filters
          </p>
          <p className="muted">Try another category or price, or ask us to make it for you.</p>
          <div className="row-wrap" style={{ justifyContent: "center" }}>
            {hasFilters ? (
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
            <ButtonLink href="/custom">Request a custom piece</ButtonLink>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid">
            {products.data.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {meta && meta.totalPages > 1 ? (
            <nav className={styles.pagination} aria-label="Pagination">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                ← Previous
              </Button>
              <span className={styles.pageInfo}>
                Page {page} of {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next →
              </Button>
            </nav>
          ) : null}
        </>
      )}

      <p className="muted" style={{ marginTop: 28, fontSize: 13 }}>
        Looking for something you don&apos;t see?{" "}
        <Link href="/custom" style={{ fontWeight: 700 }}>
          Ask us to make it
        </Link>
        .
      </p>
    </div>
  );
}

export function ShopSkeleton() {
  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 56 }} aria-busy="true">
      <Skeleton width="180px" height={38} />
      <div style={{ height: 16 }} />
      <Skeleton height={46} radius={12} />
      <div style={{ height: 12 }} />
      <Skeleton height={44} radius={999} />
      <div style={{ height: 24 }} />
      <ProductGridSkeleton count={8} />
    </div>
  );
}
