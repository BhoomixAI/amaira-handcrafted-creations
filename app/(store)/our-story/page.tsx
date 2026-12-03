import type { Metadata } from "next";
import { OurStoryView } from "@/components/our-story/our-story-view";

export const metadata: Metadata = {
  title: "Our Story · Amaira Handcraft Creation",
  description: "Meet the Delhi studio and makers behind Amaira’s forever flowers, keepsakes and thoughtful handmade gifts.",
};

export default function OurStoryPage() {
  return <OurStoryView />;
}
