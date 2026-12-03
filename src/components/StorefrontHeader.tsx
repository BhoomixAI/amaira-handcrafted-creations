"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/icons";
import { BrandFlowerMark } from "@/components/home/story-illustrations";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useWishlist } from "@/components/providers/wishlist";
import styles from "@/components/home/store-view.module.css";

const NAV_ITEMS = [
  { href: "/home", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/custom-gifts", label: "Custom Gifts" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track", label: "Track Order" },
];

export function StorefrontHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { ids } = useWishlist();
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const query = searchTerm.trim();
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
    setMenuOpen(false);
  }

  return (
    <>
      <div className={styles.announcementBar} role="note">
        <span className={styles.announcementDesktop}>
          Handmade in Delhi · Same-day delivery within Delhi via Porter, subject to availability ♡
        </span>
        <span className={styles.announcementMobile}>Handmade in Delhi · Same-day delivery within Delhi via Porter, subject to availability ♡</span>
      </div>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandCluster}>
            <Link href="/home" className={styles.brandPill} aria-label="Amaira, handcrafted with love">
              <span className={styles.brandNameRow}>
                <span>AMAIRA</span>
                <BrandFlowerMark size={17} />
              </span>
              <span className={styles.brandScript}>Handcrafted with love</span>
            </Link>
            <Link href="/" className={styles.worldLink}><span aria-hidden="true">←</span> 3D World</Link>
          </div>

          <nav className={styles.navPill} aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || (item.href !== "/home" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={`${styles.actionsPill} ${pathname === "/signin" ? styles.signInActions : ""}`}>
            <form className={styles.searchBar} role="search" onSubmit={submitSearch}><label htmlFor="storefront-search" className="visually-hidden">Search handmade treasures</label><input id="storefront-search" type="search" value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} placeholder="Search handmade treasures..." /><button type="submit" className={styles.searchSubmit} aria-label="Search"><SearchIcon size={16} /></button></form><button type="button" className={styles.iconBtn + " " + styles.mobileSearchBtn} aria-label="Search" onClick={()=>{setMenuOpen(true);setTimeout(()=>document.getElementById("storefront-drawer-search")?.focus(),60);}}><SearchIcon size={19} /></button>
            <Link href="/wishlist" className={`${styles.iconBtn} ${pathname === "/wishlist" ? styles.iconBtnActive : ""}`} aria-label={`Wishlist, ${ids.size} items`} aria-current={pathname === "/wishlist" ? "page" : undefined}>
              <HeartIcon size={19} />
              {ids.size > 0 ? <span className={styles.badge}>{ids.size}</span> : null}
            </Link>
            <Link href="/cart" className={`${styles.iconBtn} ${pathname === "/cart" ? styles.iconBtnActive : ""}`} aria-label={`Shopping bag, ${itemCount} items`} aria-current={pathname === "/cart" ? "page" : undefined}>
              <CartIcon size={19} />
              {itemCount > 0 ? <span className={styles.badge}>{itemCount}</span> : null}
            </Link>
            <Link href={user ? "/account" : "/signin"} className={`${styles.iconBtn} ${pathname === "/signin" ? styles.iconBtnActive : styles.desktopOnlyAction}`} aria-label={user ? "My account" : "Sign in"} aria-current={pathname === "/signin" ? "page" : undefined}>
              <UserIcon size={19} />
            </Link>
            <button type="button" className={`${styles.iconBtn} ${styles.menuBtn}`} aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <>
          <div className={styles.overlay} role="presentation" onClick={() => setMenuOpen(false)} />
          <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Store navigation">
            <div className={styles.drawerHead}>
              <div className={styles.drawerTitle}>Menu</div>
              <button type="button" className={styles.drawerClose} aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <CloseIcon size={20} />
              </button>
            </div>
            <div className={styles.drawerBody}>
              <form role="search" onSubmit={submitSearch} style={{ display: "flex", gap: 8 }}>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  id="storefront-drawer-search" placeholder="Search handmade treasures..." aria-label="Search handmade treasures" />
                <button type="submit" className="btn btn-primary btn-sm" aria-label="Search">
                  <SearchIcon size={17} />
                </button>
              </form>
              <nav className={styles.menuList} aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const active =
                    pathname === item.href || (item.href !== "/home" && pathname.startsWith(`${item.href}/`));
                  return (
                    <Link key={item.href} href={item.href} className={`${styles.menuLink} ${active ? styles.menuLinkActive : ""}`} onClick={() => setMenuOpen(false)}>
                      <span>{item.label}</span>
                      <span aria-hidden="true">?</span>
                    </Link>
                  );
                })}
                <Link href="/" className={styles.menuLink} onClick={() => setMenuOpen(false)}>
                  <span>3D World</span>
                  <span aria-hidden="true">?</span>
                </Link>
                <Link href="/wishlist" className={styles.menuLink} onClick={() => setMenuOpen(false)}>
                  <span>Wishlist</span>
                  <span aria-hidden="true">({ids.size})</span>
                </Link>
                <Link href="/cart" className={styles.menuLink} onClick={() => setMenuOpen(false)}>
                  <span>Shopping Bag</span>
                  <span aria-hidden="true">({itemCount})</span>
                </Link>
                <Link href={user ? "/account" : "/signin"} className={styles.menuLink} onClick={() => setMenuOpen(false)}>
                  <span>{user ? "My Account" : "Sign In"}</span>
                  <span aria-hidden="true">?</span>
                </Link>
              </nav>
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
