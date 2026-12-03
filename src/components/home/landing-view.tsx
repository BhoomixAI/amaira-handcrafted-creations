"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const DesktopLanding = dynamic(() => import("./desktop-landing").then((m) => m.DesktopLanding), {
  ssr: false,
  loading: () => <div style={{ minHeight: "100dvh", background: "#FFF6F8" }} aria-hidden="true" />,
});

const MobileLanding = dynamic(() => import("./mobile-landing").then((m) => m.MobileLanding), {
  ssr: false,
  loading: () => <div style={{ minHeight: "100dvh", background: "#FFF6F8" }} aria-hidden="true" />,
});

export function LandingView() {
  const [mobile, setMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  if (mobile === null) {
    return <div style={{ minHeight: "100dvh", background: "#FFF6F8" }} aria-hidden="true" />;
  }

  return mobile ? <MobileLanding /> : <DesktopLanding />;
}
