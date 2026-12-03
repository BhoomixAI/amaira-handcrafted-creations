"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { InstagramIcon } from "@/components/icons";

const shopLinks = [
  { href: "/shop", label: "All products" },
  { href: "/shop?sort=latest", label: "New arrivals" },
  { href: "/custom-gifts", label: "Custom gifts" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/about", label: "About" },
];

const helpLinks = [
  { href: "/track", label: "Track your order" },
  { href: "/shipping-policy", label: "Shipping & delivery" },
  { href: "/refund-policy", label: "Returns & cancellations" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact us" },
];

export function SiteFooter() {
  const pathname = usePathname();

  // The storefront home renders its own footer; the 3D landing page uses this shared one.
  if (pathname === "/home") {
    return null;
  }

  return (
    <footer style={{ background: "var(--ink)", color: "#f3e6ec", marginTop: 8 }}>
      <div
        className="container"
        style={{
          padding: "44px 20px 28px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 26,
              fontWeight: 800,
              color: "#fff",
            }}
          >
            Amaira
          </span>
          <span style={{ fontSize: 14 }}>
            A little shop full of happiness. Crafts, cute finds and gifting from Delhi.
          </span>
        </div>

        <nav aria-label="Shop" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontWeight: 700, color: "#fff", marginBottom: 6 }}>Shop</span>
          {shopLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{ color: "#f3e6ec", padding: "6px 0", fontSize: 14 }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <nav aria-label="Help" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontWeight: 700, color: "#fff", marginBottom: 6 }}>Help</span>
          {helpLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{ color: "#f3e6ec", padding: "6px 0", fontSize: 14 }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontWeight: 700, color: "#fff" }}>Say hello</span>
          <a
            href="https://www.instagram.com/amairahandcraft_creation/"
            target="_blank"
            rel="noreferrer"
            style={{
              color: "#ffd4e2",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              minHeight: 44,
              fontWeight: 600,
            }}
          >
            <InstagramIcon /> @amairahandcraft_creation
          </a>
          <span style={{ fontSize: 14 }}>
            Same-day delivery through Porter within Delhi, subject to availability.
          </span>
          <Link href="/contact" style={{ color: "#ffd4e2", fontSize: 14 }}>
            Contact details →
          </Link>
        </div>
      </div>

      <div
        className="container"
        style={{
          padding: "16px 20px 28px",
          borderTop: "1px solid var(--ink-soft)",
          fontSize: 13,
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          justifyContent: "space-between",
        }}
      >
        <span>© Amaira Handcraft Creation · Delhi, India</span>
        <span style={{ display: "flex", gap: 16 }}>
          <Link href="/terms" style={{ color: "#f3e6ec" }}>
            Terms
          </Link>
          <Link href="/privacy" style={{ color: "#f3e6ec" }}>
            Privacy
          </Link>
        </span>
      </div>
    </footer>
  );
}
