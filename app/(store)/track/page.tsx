import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/orders/track-view";

export const metadata: Metadata = {
  title: "Track your order · Amaira Handcraft Creation",
  description: "Follow your handmade order from placed to delivered.",
};

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackView />
    </Suspense>
  );
}
