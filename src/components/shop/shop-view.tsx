"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { SearchIcon, CloseIcon } from "@/components/icons";
import { useApi } from "@/lib/use-api";
import type { Product, ProductListResponse } from "@/lib/types";
import { formatPaise } from "@/lib/format";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist } from "@/components/providers/wishlist";
import { CloudLayer, CornerAccents, CrafterMascotArt, PetalField } from "@/components/home/store-illustrations";
import styles from "./shop.module.css";

const categories = [
  { slug: "", label: "All" }, { slug: "bouquets", label: "💐 Forever Bouquets" },
  { slug: "hair-accessories", label: "🎀 Hair Accessories" }, { slug: "amigurumi", label: "🧸 Amigurumi & Plushies" },
  { slug: "pressed-flower-resin", label: "💎 Pressed Flower Resin" }, { slug: "gift-boxes", label: "🎁 Gift Boxes" },
  { slug: "cozy-decor", label: "🕯️ Cozy Decor" },
];
const fallbackSpecs = [
  ["Forever Pipe-Cleaner Tulip Bouquet", 649, "bouquets", "Bestseller", "🌷"],
  ["Pressed Flower Resin Pendant", 799, "pressed-flower-resin", "New", "🌼"],
  ["Custom Wax-Sealed Love Letter Box", 799, "gift-boxes", "Limited", "💌"],
  ["Pastel Bunny Amigurumi", 899, "amigurumi", "Bestseller", "🐰"],
  ["Satin Ribbon Hair Claw", 349, "hair-accessories", "New", "🎀"],
  ["Cozy Vanilla Pillar Candles", 799, "cozy-decor", "Bestseller", "🕯️"],
  ["Cherry Blossom Crochet Coasters", 449, "cozy-decor", "New", "🌸"],
  ["Evil-Eye & Pearl Bag Charm", 399, "hair-accessories", "Limited", "🧿"],
] as const;
const fallbackProducts: Product[] = fallbackSpecs.map(([name, price, slug, _badge], index) => ({
  id: `storybook-${index}`, name, slug: `handmade-${index}`, description: "Thoughtfully handmade in Delhi.",
  price: price * 100, compareAtPrice: null, category: { id: slug, name: categories.find((item) => item.slug === slug)?.label ?? slug, slug },
  images: [], variants: [], inStock: true, wishlistCount: 0, isHandmade: true, isCustomisable: true,
  isFeatured: false, isBestseller: index % 3 === 0, prepTime: null, tags: [], createdAt: "",
}));

function ProductArt({ index }: { index: number }) {
  const art = [
    <><path d="M48 120h64l-8 44H56z" fill="#efd9c9"/><path d="M80 120V60m0 60L56 76m24 44 25-47" stroke="#6c9670" strokeWidth="5"/><g fill="#ef91b2"><path d="M70 67q10-28 21 0-10 16-21 0"/><path d="M45 80q11-27 22 0-10 16-22 0"/><path d="M94 77q12-27 23 0-11 16-23 0"/></g></>,
    <><path d="M80 50c26 0 33 31 0 69-33-38-26-69 0-69z" fill="#f6dbe3" stroke="#bd708d" strokeWidth="3"/><g fill="#f7a9be"><circle cx="70" cy="79" r="6"/><circle cx="88" cy="92" r="7"/><circle cx="79" cy="105" r="5"/></g><path d="M80 119v28" stroke="#bd708d" strokeWidth="4"/><circle cx="80" cy="150" r="8" fill="#e8c875"/></>,
    <><rect x="38" y="75" width="84" height="60" rx="8" fill="#fffaf5" stroke="#d78ca5" strokeWidth="3"/><path d="m39 79 41 30 41-30" fill="none" stroke="#d78ca5" strokeWidth="3"/><path d="M80 88c-15-12-19 8 0 16 19-8 15-28 0-16z" fill="#bc6583"/></>,
    <><ellipse cx="80" cy="139" rx="31" ry="22" fill="#f7c8d6"/><circle cx="80" cy="88" r="28" fill="#fff4f3" stroke="#d48ca5" strokeWidth="3"/><path d="M61 70 58 39q20 0 23 27m4 0q3-27 23-27l-3 31" fill="#f7c8d6" stroke="#d48ca5" strokeWidth="3"/><circle cx="71" cy="89" r="2.5" fill="#49313b"/><circle cx="89" cy="89" r="2.5" fill="#49313b"/></>,
    <><path d="M47 71q33-37 66 0l-10 22H57z" fill="#e68da9"/><path d="M80 58q-20-23-31-6 8 20 31 14 23 6 31-14-11-17-31 6z" fill="#f5b9cb"/><path d="M80 68v17" stroke="#bd6685" strokeWidth="7"/></>,
    <><rect x="52" y="93" width="21" height="58" rx="8" fill="#fff6e8" stroke="#e4bd9e" strokeWidth="2"/><rect x="81" y="72" width="21" height="79" rx="8" fill="#fff6e8" stroke="#e4bd9e" strokeWidth="2"/><path d="M62 88V77m29-10V55" stroke="#e4bd9e" strokeWidth="3"/><ellipse cx="77" cy="155" rx="44" ry="7" fill="#e6cbb8"/></>,
    <><g fill="#f4a4bd"><circle cx="80" cy="97" r="17"/><circle cx="80" cy="63" r="17"/><circle cx="111" cy="85" r="17"/><circle cx="99" cy="119" r="17"/><circle cx="61" cy="121" r="17"/><circle cx="49" cy="83" r="17"/></g><circle cx="80" cy="94" r="13" fill="#f7d278"/></>,
    <><circle cx="80" cy="94" r="27" fill="#fff" stroke="#487bb7" strokeWidth="6"/><circle cx="80" cy="94" r="12" fill="#4887cc"/><path d="M57 116 45 145m58-29 12 29M80 122v25" stroke="#db9b78" strokeWidth="4"/><circle cx="80" cy="43" r="8" fill="#f3cf78"/></>,
  ][index % 8];
  return <svg viewBox="0 0 160 180" aria-hidden="true" className={styles.art}>{art}</svg>;
}

export function ShopView() {
  const router = useRouter(); const pathname = usePathname(); const params = useSearchParams();
  const { data } = useApi<ProductListResponse>("/api/products?limit=100");
  const { user } = useAuth(); const { cart, itemCount, addItem, setQuantity, removeItem } = useCart();
  const { ids, isSaved, toggle } = useWishlist(); const { toast } = useToast();
  const [bagOpen, setBagOpen] = useState(false); const [searchDraft, setSearchDraft] = useState(params.get("q") ?? "");
  const [localBag, setLocalBag] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const q = params.get("q") ?? ""; const category = params.get("category") ?? "";
  const allProducts = data?.data?.length ? data.data : fallbackProducts;
  const usingFallback = !data?.data?.length;
  const products = useMemo(() => {
    let result = allProducts.filter((product) => (!q || `${product.name} ${product.category.name}`.toLowerCase().includes(q.toLowerCase())) && (!category || product.category.slug === category));
    const min = Number(params.get("minPrice") ?? 0) * 100; const max = Number(params.get("maxPrice") ?? 0) * 100;
    const priceBand = params.get("price");
    result = result.filter((product) => product.price >= min && (!max || product.price <= max) && (priceBand !== "high" || product.price > 80000));
    const sort = params.get("sort");
    if (sort === "price_asc") result.sort((a,b) => a.price-b.price);
    if (sort === "price_desc") result.sort((a,b) => b.price-a.price);
    if (sort === "latest") result.reverse();
    return result;
  }, [allProducts, q, category, params]);
  function update(values: Record<string,string|null>) { const next = new URLSearchParams(params.toString()); for (const [key,value] of Object.entries(values)) value ? next.set(key,value) : next.delete(key); router.replace(next.size ? `${pathname}?${next}` : pathname,{scroll:false}); }
  async function add(product: Product) {
    setBusy(product.id);
    try {
      if (usingFallback) setLocalBag((current) => ({...current,[product.id]:(current[product.id] ?? 0)+1}));
      else { const variant = product.variants.find((item)=>item.inStock) ?? product.variants[0]; if (!variant) throw new Error("This piece is out of stock"); await addItem(variant.id); }
      toast("Added to your treasure bag ♡"); setBagOpen(true);
    } catch (e) { toast(e instanceof Error ? e.message : "Could not add this piece", "error"); } finally { setBusy(null); }
  }
  const localItems = fallbackProducts.filter((item)=>localBag[item.id]);
  const visibleCount = itemCount + Object.values(localBag).reduce((a,b)=>a+b,0);
  return <main className={styles.page}>

    <div className={styles.sky}><div className={styles.atmosphere}><CloudLayer/><PetalField/><CornerAccents/></div>

      <section className={styles.content}>
        <div className={styles.hero}><h1>Shop <span>♥</span></h1><p>Handmade Treasures ♥ ~ Discover our little world of magic ~</p></div>
        <div className={styles.controls}><form className={styles.search} onSubmit={(e)=>{e.preventDefault();update({q:searchDraft||null});}}><SearchIcon size={17}/><input value={searchDraft} onChange={(e)=>setSearchDraft(e.target.value)} placeholder="Search bouquets, keychains, evil-eye..." aria-label="Search products"/><button>Search</button></form>
          <select aria-label="Filter by price" value={params.get("price")??""} onChange={(e)=>{const v=e.target.value;update({minPrice:v==="mid"?"500":v==="high"?"800":null,maxPrice:v==="low"?"500":v==="mid"?"800":null,price:v||null});}}><option value="">Any price</option><option value="low">Under ₹500</option><option value="mid">₹500 – ₹800</option><option value="high">Above ₹800</option></select>
          <select aria-label="Sort products" value={params.get("sort")??"popular"} onChange={(e)=>update({sort:e.target.value==="popular"?null:e.target.value})}><option value="popular">Sort: Most popular</option><option value="price_asc">Price: Low to High</option><option value="price_desc">Price: High to Low</option></select>
        </div>
        <div className={styles.categories} aria-label="Product categories">{categories.map((item)=><button key={item.slug} className={(category===item.slug)?styles.categoryActive:""} onClick={()=>update({category:item.slug||null})}>{item.label}</button>)}</div>
        <div className={styles.catalogTitle}><h2>Handmade Catalog</h2><span>{products.length} treasures</span><small>Every piece handcrafted to order in Delhi ♡</small></div>
        <div className={styles.grid}>{products.map((product)=>{const index=fallbackProducts.findIndex((item)=>item.id===product.id);const fallbackIndex=index<0?products.indexOf(product):index;const badge=fallbackSpecs[fallbackIndex]?.[3] ?? (product.isBestseller?"Bestseller":"New");const saved=isSaved(product.id);return <article className={styles.card} key={product.id}><div className={styles.artBox}><span className={styles.badge}>{badge}</span><button className={styles.heart} aria-label={saved?"Remove from wishlist":"Add to wishlist"} onClick={()=>void toggle({id:product.id,name:product.name,slug:product.slug,pricePaise:product.price,imageUrl:product.images[0]?.url??null}).catch(()=>toast("Could not update wishlist","error"))}>{saved?"♥":"♡"}</button>{product.images[0]?.url&&!usingFallback?<img src={product.images[0].url} alt={product.name}/>:<ProductArt index={fallbackIndex}/>}</div><div className={styles.productInfo}><small>{product.category.name}</small><h3>{product.name}</h3><div><b>{formatPaise(product.price)}</b><button onClick={()=>void add(product)} disabled={busy===product.id}>{busy===product.id?"Adding…":"+ Add to Bag"}</button></div></div></article>;})}</div>
        {products.length===0&&<p className={styles.noResults}>No treasures match those filters. Try another search or ask us to make one just for you.</p>}
        <div className={styles.mascot}><span><CrafterMascotArt/></span><Link href="/custom-gifts">Can’t find what you’re looking for? <b>Ask us to make it! 💌</b></Link></div>
      </section>
    </div>
    {bagOpen&&<div className={styles.overlay} onMouseDown={(e)=>{if(e.target===e.currentTarget)setBagOpen(false)}}><aside className={styles.drawer}><div className={styles.drawerHead}><h2>Your Treasure Bag ♡</h2><button onClick={()=>setBagOpen(false)} aria-label="Close bag"><CloseIcon/></button></div><p className={styles.delivery}>Same-day Porter delivery in Delhi, subject to availability.</p><div className={styles.drawerItems}>{(cart?.items??[]).map((item)=><div className={styles.drawerItem} key={item.id}><div><b>{item.productName}</b><span>{formatPaise(item.unitPricePaise)}</span><div className={styles.qty}><button onClick={()=>void (item.quantity<=1?removeItem(item.id):setQuantity(item.id,item.quantity-1))}>−</button>{item.quantity}<button onClick={()=>void setQuantity(item.id,item.quantity+1)}>+</button></div></div></div>)}{localItems.map((item)=><div className={styles.drawerItem} key={item.id}><div><b>{item.name}</b><span>{formatPaise(item.price)}</span><div className={styles.qty}><button onClick={()=>setLocalBag((b)=>({...b,[item.id]:Math.max(0,(b[item.id]??0)-1)}))}>−</button>{localBag[item.id]}<button onClick={()=>setLocalBag((b)=>({...b,[item.id]:(b[item.id]??0)+1}))}>+</button></div></div></div>)}{!visibleCount&&<p>Your bag is waiting for a little magic.</p>}</div>{visibleCount>0&&<Link href="/cart" className={styles.checkout}>Continue to bag</Link>}</aside></div>}
  </main>;
}

export function ShopSkeleton() { return <div className={styles.page}>
<div className={styles.content}><h1>Shop ♥</h1><p>Gathering handmade treasures…</p></div></div>; }
