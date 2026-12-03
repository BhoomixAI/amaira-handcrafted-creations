import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Caveat,
  Cormorant_Garamond,
  DM_Sans,
  Dancing_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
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

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-script",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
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
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${cormorant.variable} ${playfair.variable} ${dancingScript.variable} ${jakarta.variable} ${caveat.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
