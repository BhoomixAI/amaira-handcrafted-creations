"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./header.module.css";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useWishlist } from "@/components/providers/wishlist";
import { StorefrontHeader } from "@/components/StorefrontHeader";

const navItems = [
  { href: "/home", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/custom-gifts", label: "Custom gifts" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track", label: "Track order" },
];

function LogoMark() {
  return (
    <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="10" r="7" fill="#F49AB8" />
      <circle cx="29.5" cy="17" r="7" fill="#F7C1D4" />
      <circle cx="26" cy="28" r="7" fill="#F49AB8" />
      <circle cx="14" cy="28" r="7" fill="#F7C1D4" />
      <circle cx="10.5" cy="17" r="7" fill="#F49AB8" />
      <circle cx="20" cy="20" r="6" fill="#F4B13E" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { ids } = useWishlist();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (["/home", "/shop", "/custom", "/custom-gifts", "/our-story", "/track", "/wishlist", "/cart", "/signin"].includes(pathname)) {
    return <StorefrontHeader />;
  }

  if (pathname === "/") {
    return null;
  }

  function search(event: React.FormEvent) {
    event.preventDefault();
    const query = term.trim();
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
    setOpen(false);
  }

  function isActive(href: string) {
    return pathname.startsWith(href);
  }

  return (
    <>
      <div className={styles.announcement}>
        Handmade in Delhi · Same-day delivery within Delhi via Porter, subject to availability ♡
      </div>
      <header className={styles.header}>
        <div className={`container ${styles.inner}`}>
          <Link href="/" className={styles.logo} aria-label="Amaira Handcraft Creation home">
            <LogoMark />
            <span className={styles.logoText}>
              <span className={styles.logoName}>Amaira</span>
              <span className={styles.logoSub}>Handcraft Creation</span>
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Main">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isActive(item.href) ? styles.navLinkActive : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <form className={styles.searchForm} role="search" onSubmit={search}>
              <label htmlFor="header-search" className="visually-hidden">
                Search products
              </label>
              <input
                id="header-search"
                type="search"
                placeholder="Search gifts…"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
              />
              <button type="submit" className={styles.searchButton} aria-label="Search">
                <SearchIcon size={18} />
              </button>
            </form>

            <Link href="/wishlist" className="icon-btn" aria-label={`Wishlist, ${ids.size} items`}>
              <HeartIcon />
              {ids.size > 0 ? <span className="count-badge">{ids.size}</span> : null}
            </Link>
            <Link href="/cart" className="icon-btn" aria-label={`Cart, ${itemCount} items`}>
              <CartIcon />
              {itemCount > 0 ? <span className="count-badge">{itemCount}</span> : null}
            </Link>
            <Link
              href={user ? "/account" : "/signin"}
              className="icon-btn"
              aria-label={user ? "My account" : "Sign in"}
            >
              <UserIcon />
            </Link>
            <button
              type="button"
              className={styles.menuButton}
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div className={styles.overlay} role="presentation" onClick={() => setOpen(false)}>
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHead}>
              <span className={styles.logoName}>Menu</span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>

            <form className={styles.drawerSearch} role="search" onSubmit={search}>
              <label htmlFor="drawer-search" className="visually-hidden">
                Search products
              </label>
              <input
                id="drawer-search"
                type="search"
                placeholder="Search bouquets, charms…"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" aria-label="Search">
                <SearchIcon size={18} />
              </button>
            </form>

            <nav className={styles.drawerNav} aria-label="Mobile">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              ))}
              <Link href="/wishlist" onClick={() => setOpen(false)}>
                Wishlist ({ids.size})
              </Link>
              <Link href="/cart" onClick={() => setOpen(false)}>
                Cart ({itemCount})
              </Link>
              <Link href={user ? "/account" : "/signin"} onClick={() => setOpen(false)}>
                {user ? "My account" : "Sign in"}
              </Link>
            </nav>

            <Link
              href="/custom-gifts"
              className="btn btn-primary btn-block"
              onClick={() => setOpen(false)}
            >
              Request a custom gift
            </Link>
          </aside>
        </div>
      ) : null}
    </>
  );
}
