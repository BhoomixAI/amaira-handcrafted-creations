"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ISLAND_DESTINATIONS, type IslandId } from "./destinations";
import { FantasyWorldCanvas, type ProjectedPin } from "./fantasy-world-canvas";
import { CornerFloralGarland, IslandMedallionArt, TerraceGirlAndCat } from "./story-illustrations";
import styles from "./home.module.css";

function WorldTitle({ hint }: { hint: string }) {
  return (
    <>
      <div className={styles.worldTitleLockup}>
        <span className={styles.worldKicker}>THE LITTLE WORLD OF</span>
        <span className={styles.worldHeading}>
          Amaira <span className={styles.worldHeadingHeart}>â™¡</span>
        </span>
      </div>
      <span className={styles.dragHint}>{hint}</span>
    </>
  );
}

/**
 * Full-screen 3D floating-islands showcase rendered at `/`.
 * No storefront chrome â€” entering the store fades into `/home`.
 */
export function DesktopLanding() {
  const router = useRouter();

  const [hoveredIsland, setHoveredIsland] = useState<IslandId | null>(null);
  const [entering, setEntering] = useState(false);

  const medallionRefs = useRef<Partial<Record<IslandId, HTMLAnchorElement | null>>>({});
  const labelRefs = useRef<Partial<Record<IslandId, HTMLAnchorElement | null>>>({});

  useEffect(() => {
    if (!entering) return;
    const timer = window.setTimeout(() => router.push("/home"), 420);
    return () => window.clearTimeout(timer);
  }, [entering, router]);

  const handlePinsUpdate = useCallback((pins: Record<IslandId, ProjectedPin>) => {
    for (const dest of ISLAND_DESTINATIONS) {
      const pin = pins[dest.id];
      if (!pin) continue;
      const med = medallionRefs.current[dest.id];
      const lbl = labelRefs.current[dest.id];
      if (med) {
        // Keep the Gift Village charm clear of the centered sky-exploration hint.
        const charmDrop = dest.id === "gift-village" ? 44 : 0;
        med.style.opacity = pin.visible ? "1" : "0";
        med.style.transform = `translate3d(${pin.topX}px, ${pin.topY + charmDrop}px, 0) translate(-50%, -100%) scale(${pin.scale.toFixed(3)})`;
      }
      if (lbl) {
        lbl.style.opacity = pin.visible ? "1" : "0";
        lbl.style.transform = `translate3d(${pin.labelX}px, ${pin.labelY}px, 0) translate(-50%, 0) scale(${pin.scale.toFixed(3)})`;
      }
    }
  }, []);

  const enterStore = useCallback(() => {
    setEntering(true);
  }, []);

  const handleSelectIsland = useCallback(() => {
    enterStore();
  }, [enterStore]);

  return (
    <div className={styles.pageWrap}>
      <section
        className={`${styles.worldSection} ${styles.landingWorld}`}
        aria-label="The Little World of Amaira"
      >
        <CornerFloralGarland />

        <div className={styles.canvasLayer}>
          <FantasyWorldCanvas
            hoveredId={hoveredIsland}
            focusedId={null}
            tourActive={false}
            onHoverIsland={setHoveredIsland}
            onSelectIsland={handleSelectIsland}
            onPinsUpdate={handlePinsUpdate}
          />
        </div>
        <div className={styles.worldVignette} />

        {/* Projected 3D floating island medallions & labels */}
        <div className={styles.islandPinsLayer} aria-label="Interactive shopping islands">
          {ISLAND_DESTINATIONS.map((dest) => {
            const active = hoveredIsland === dest.id;
            const handlePinClick = (event: React.MouseEvent) => {
              event.preventDefault();
              enterStore();
            };
            return (
              <div key={dest.id} className={styles.islandPinGroup}>
                <Link
                  ref={(el) => {
                    medallionRefs.current[dest.id] = el;
                  }}
                  href="/home"
                  onClick={handlePinClick}
                  aria-label={`${dest.name} â€” ${dest.subtitle}`}
                  className={`${styles.islandMedallion} ${active ? styles.islandMedallionActive : ""}`}
                  onMouseEnter={() => setHoveredIsland(dest.id)}
                  onMouseLeave={() => setHoveredIsland(null)}
                  onFocus={() => setHoveredIsland(dest.id)}
                  onBlur={() => setHoveredIsland(null)}
                >
                  <IslandMedallionArt id={dest.id} />
                </Link>

                <Link
                  ref={(el) => {
                    labelRefs.current[dest.id] = el;
                  }}
                  href="/home"
                  onClick={handlePinClick}
                  className={`${styles.islandLabelRibbon} ${active ? styles.islandLabelRibbonActive : ""}`}
                  onMouseEnter={() => setHoveredIsland(dest.id)}
                  onMouseLeave={() => setHoveredIsland(null)}
                  onFocus={() => setHoveredIsland(dest.id)}
                  onBlur={() => setHoveredIsland(null)}
                >
                  <span>{dest.name}</span>
                  <span style={{ color: "#C96D8C", fontSize: "0.88em" }} aria-hidden="true">
                    â™¡
                  </span>
                </Link>
              </div>
            );
          })}
        </div>

        <div className={styles.landingIntro}>
          <WorldTitle hint="Drag sky to explore Â· Click any floating island" />
        </div>

        <div className={styles.landingCtaWrap}>
          <Link
            href="/home"
            className={styles.landingCta}
            onClick={(event) => {
              event.preventDefault();
              enterStore();
            }}
          >
            <span>Enter Store</span>
            <span aria-hidden="true">â™¡</span>
          </Link>
        </div>

        <div className={styles.terraceAnchor}>
          <TerraceGirlAndCat />
        </div>
      </section>

      {/* Soft fade while transitioning from the landing into the store */}
      {entering ? <div className={styles.landingFade} aria-hidden="true" /> : null}
    </div>
  );
}
