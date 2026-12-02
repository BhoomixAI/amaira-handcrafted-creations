import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

const siteUrl = process.env.APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Amaira Handcraft Creation | Handmade crafts, cute finds & gifting",
    template: "%s | Amaira Handcraft Creation",
  },
  description:
    "A little shop full of happiness. Handmade pipe-cleaner flowers, charms, evil-eye hangings and thoughtful gifts, made in Delhi with same-day delivery via Porter.",
  openGraph: {
    type: "website",
    siteName: "Amaira Handcraft Creation",
    title: "Amaira Handcraft Creation",
    description:
      "Handmade crafts, cute finds and gifting from Delhi. Forever flowers, charms and little gifts.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Amaira Handcraft Creation",
    description: "Handmade crafts, cute finds and gifting from Delhi.",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF6F8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} ${cormorant.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
