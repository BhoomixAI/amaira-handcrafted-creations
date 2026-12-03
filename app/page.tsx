import type { Metadata } from "next";
import { HomeView } from "@/components/home/home-view";
import { SiteFooter } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "Amaira Handcraft Creation · handmade gifts from Delhi",
  description:
    "Forever-blooming pipe-cleaner flowers, charms, evil-eye hangings and little gifts, handmade in Delhi. Same-day delivery within Delhi through Porter, subject to availability.",
};

export default function LandingPage() {
  return (
    <>
      <HomeView variant="landing" />
      <SiteFooter />
    </>
  );
}
