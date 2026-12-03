"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./landing-view.module.css";

const islands = [
  { id: "flower", icon: "🌷", name: "Flower Garden", short: "Flowers", href: "/shop?category=Forever%20Bouquets", title: "Forever-blooming bouquets", description: "A little meadow of hand-twisted blooms and cherry blossoms.", scene: "flower" },
  { id: "craft", icon: "🧶", name: "Craft Studio", short: "Crafts", href: "/custom-gifts", title: "Made by hand, made for you", description: "Meet the cozy corner where tiny keepsakes come to life.", scene: "craft" },
  { id: "jewellery", icon: "💎", name: "Jewellery Studio", short: "Jewellery", href: "/shop?category=Pressed%20Flower%20Resin", title: "Little treasures to keep", description: "Pressed petals, pearly details, and everyday sparkle.", scene: "jewellery" },
  { id: "gift", icon: "🎁", name: "Gift Village", short: "Gifts", href: "/shop?category=Gift%20Boxes", title: "Gifts with a story", description: "Thoughtful little parcels, wrapped with a whole lot of love.", scene: "gift" },
] as const;

function IslandArt({ scene }: { scene: string }) {
  return (
    <svg className={styles.art} viewBox="0 0 280 185" aria-hidden="true">
      <ellipse cx="140" cy="156" rx="113" ry="15" fill="#b9a0b2" opacity=".22" />
      <path d="M24 112 Q140 133 256 112 L219 163 Q140 184 61 163Z" fill="#d990aa" />
      <path d="M140 125 L140 176 Q180 174 219 163 L256 112Z" fill="#e9a9bb" />
      <path d="M24 112 Q140 135 256 112 Q242 82 140 80 Q38 82 24 112Z" fill="#badd9e" stroke="#91bc7a" strokeWidth="3" />
      <path d="M37 109 Q140 126 243 109" fill="none" stroke="#e2f0c8" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      {scene === "flower" && <>
        <path d="M184 109 Q201 132 192 165" stroke="#81d8e1" strokeWidth="9" fill="none" strokeLinecap="round"/><ellipse cx="192" cy="166" rx="17" ry="4" fill="#d7fbfa"/>
        <rect x="85" y="62" width="76" height="48" rx="8" fill="#fffaf4" stroke="#dc9aac" strokeWidth="3"/><path d="M77 65 L123 34 L170 65Z" fill="#f5bfd0" stroke="#d889a2" strokeWidth="3"/><rect x="115" y="80" width="18" height="30" rx="9" fill="#fce2ed" stroke="#cf879d" strokeWidth="2"/><rect x="96" y="77" width="13" height="13" rx="4" fill="#ffe59e"/><rect x="143" y="77" width="13" height="13" rx="4" fill="#ffe59e"/>
        <path d="M86 104v-17m12 17V86m88 15V89" stroke="#87a978" strokeWidth="2"/><circle cx="86" cy="83" r="9" fill="#f6adc3"/><circle cx="98" cy="82" r="7" fill="#f8c8d8"/><circle cx="186" cy="85" r="9" fill="#f5aac1"/>
        <path d="M133 38 C122 25 139 24 133 13 C151 22 139 31 133 38Z" fill="#fff" opacity=".85"/>
      </>}
      {scene === "craft" && <>
        <path d="M64 103 L95 47 L126 103Z" fill="#e9b3c8" stroke="#ce879e" strokeWidth="3"/><rect x="78" y="78" width="36" height="27" rx="3" fill="#fff8ef"/><path d="M145 102V49h55v54" fill="#fff9f0" stroke="#cf899e" strokeWidth="3"/><path d="M137 53l36-31 35 31Z" fill="#d6b8e9" stroke="#b88bc9" strokeWidth="3"/><circle cx="159" cy="79" r="9" fill="#f3a8c0"/><circle cx="184" cy="80" r="9" fill="#f4d180"/><path d="M212 101V49h22v52M209 49h28l-14-20Z" fill="#efc985" stroke="#b68c5e" strokeWidth="3"/><circle cx="220" cy="76" r="8" fill="#f7b7c9"/><path d="M80 47l15-20 16 20" fill="none" stroke="#9b735f" strokeWidth="4"/>
      </>}
      {scene === "jewellery" && <>
        <rect x="77" y="64" width="126" height="48" rx="12" fill="#fffaf4" stroke="#d79caf" strokeWidth="3"/><path d="M69 67 Q81 28 140 28 Q198 28 211 67Z" fill="#dfc8f1" stroke="#bb91d2" strokeWidth="3"/><path d="M83 65 Q140 85 198 65" fill="none" stroke="#fff4da" strokeWidth="4" strokeDasharray="2 8"/><path d="M116 110V82a24 24 0 0 1 48 0v28" fill="#fce8ef" stroke="#dda9ba" strokeWidth="3"/><path d="M56 72l8-18 8 18-8 14zM215 57l7-15 8 15-8 13z" fill="#a9e2ed" stroke="white" strokeWidth="2"/><circle cx="140" cy="25" r="14" fill="#fff4d5" stroke="#d4ae67" strokeWidth="3"/><path d="M140 15l9 10-9 11-9-11z" fill="#8bd6e8"/>
      </>}
      {scene === "gift" && <>
        <path d="M112 103V64h55v39" fill="#fffaf2" stroke="#d79aac" strokeWidth="3"/><path d="M104 65l35-28 36 28Z" fill="#f3c5d1" stroke="#cf899d" strokeWidth="3"/><rect x="183" y="72" width="48" height="32" rx="5" fill="#fff9f2" stroke="#d79aac" strokeWidth="3"/><path d="M177 73l30-21 30 21Z" fill="#d7c0ed" stroke="#b894ce" strokeWidth="3"/><rect x="81" y="72" width="39" height="34" rx="5" fill="#fff6ed" stroke="#d79aac" strokeWidth="3"/><rect x="96" y="71" width="9" height="35" fill="#d9809c"/><rect x="79" y="65" width="43" height="9" rx="4" fill="#efabc0"/><path d="M100 65c-16-16 3-20 4-4 5-16 22-9 4 4" fill="#d9809c"/><path d="M162 46q23 16 42 0" fill="none" stroke="#bf7891" strokeWidth="2"/><path d="M169 50l8 1-4 8zM184 55l8-1-4 8zM198 51l8-1-4 8z" fill="#f2b1c7"/>
      </>}
    </svg>
  );
}

function BlossomGarland({ right = false, bottom = false }: { right?: boolean; bottom?: boolean }) {
  return <svg className={`${styles.garland} ${right ? styles.garlandRight : ""} ${bottom ? styles.garlandBottom : ""}`} viewBox="0 0 250 180" aria-hidden="true"><path d="M-5 15Q92 16 84 95T190 173M30 7Q101 40 170 15" fill="none" stroke="#8d7a78" strokeWidth="2"/><path d="M47 18q-19-13-22 1 16 11 22-1m48 12q18-16 22-2-13 14-22 2m-15 46q-17-14-20 0 14 12 20 0" fill="#a7c491"/><g fill="#f5adc2"><circle cx="34" cy="18" r="8"/><circle cx="45" cy="20" r="7"/><circle cx="39" cy="29" r="7"/><circle cx="95" cy="30" r="8"/><circle cx="106" cy="31" r="7"/><circle cx="100" cy="41" r="7"/></g><g fill="#ffe4a1"><circle cx="40" cy="23" r="3"/><circle cx="101" cy="35" r="3"/></g><path d="M91 100q-20-18-25 1 18 13 25-1m7 2q21-18 24 2-18 12-24-2" fill="#d9829e"/><path d="M94 102l-8 32m13-31 10 31" stroke="#d9829e" strokeWidth="3"/><circle cx="96" cy="101" r="4" fill="#b96a82"/></svg>;
}

export function LandingView() {
  const [activeId, setActiveId] = useState<(typeof islands)[number]["id"]>("flower");
  const active = islands.find((island) => island.id === activeId) ?? islands[0];

  return (
    <main className={styles.page}>
      <div className={styles.sunbeams} aria-hidden="true" />
      <div className={`${styles.cloud} ${styles.cloudOne}`} aria-hidden="true" />
      <div className={`${styles.cloud} ${styles.cloudTwo}`} aria-hidden="true" />
      <div className={`${styles.cloud} ${styles.cloudThree}`} aria-hidden="true" />
      <div className={styles.stars} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <span key={i} style={{ left: `${6 + (i * 37) % 90}%`, top: `${9 + (i * 23) % 77}%`, animationDelay: `${(i % 7) * -.6}s` }}>✦</span>)}</div>
      <div className={styles.petals} aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <i key={i} style={{ left: `${4 + (i * 19) % 94}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${12 + i % 5}s` }} />)}</div>
      <BlossomGarland /><BlossomGarland right /><BlossomGarland bottom />

      <header className={styles.header}>
        <div className={styles.brand}><strong>AMAIRA <span>🌸</span></strong><small>Handcrafted with love</small></div>
        <div className={styles.studio}>Delhi Studio · Same-day Porter ♡</div>
      </header>

      <section className={styles.archipelago} aria-label="Explore the Amaira floating islands">
        <svg className={styles.bridges} viewBox="0 0 1200 650" preserveAspectRatio="none" aria-hidden="true"><path d="M300 200 Q600 40 900 200M300 200Q430 440 600 470M900 200Q770 440 600 470" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="4 13" strokeLinecap="round" opacity=".9"/><g fill="#f7c6d8" stroke="#fff" strokeWidth="2"><ellipse cx="400" cy="157" rx="13" ry="6"/><ellipse cx="510" cy="125" rx="13" ry="6"/><ellipse cx="690" cy="125" rx="13" ry="6"/><ellipse cx="800" cy="157" rx="13" ry="6"/><ellipse cx="400" cy="290" rx="13" ry="6"/><ellipse cx="490" cy="380" rx="13" ry="6"/><ellipse cx="800" cy="290" rx="13" ry="6"/><ellipse cx="710" cy="380" rx="13" ry="6"/></g></svg>
        <div className={styles.islets} aria-hidden="true"><span>🌸</span><span>🌱</span><span>🌷</span></div>
        {islands.map((island) => <button key={island.id} type="button" onClick={() => setActiveId(island.id)} aria-pressed={activeId === island.id} className={`${styles.island} ${styles[island.scene]} ${activeId === island.id ? styles.selected : ""}`}>
          <IslandArt scene={island.scene} />
          <span className={styles.pin}>{island.icon} {island.name} ♡</span>
        </button>)}
      </section>

      <aside className={styles.dock} aria-live="polite">
        <div className={styles.preview}>
          <div className={styles.mascot} aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#f8d9e4"/><path d="M22 56Q20 15 50 18q31-2 29 39l-6 31H28z" fill="#65443d"/><ellipse cx="50" cy="53" rx="22" ry="25" fill="#f7d8c6"/><path d="M29 47q2-27 22-27 20 0 22 27-14-16-23-9-10-8-21 9" fill="#65443d"/><circle cx="42" cy="56" r="3" fill="#392932"/><circle cx="59" cy="56" r="3" fill="#392932"/><path d="M46 66q4 5 9 0" fill="none" stroke="#754c50" strokeWidth="2" strokeLinecap="round"/><path d="M31 94q4-22 19-22t19 22" fill="#f9f2ed"/><circle cx="31" cy="43" r="5" fill="#f4a7bd"/></svg></div>
          <div className={styles.story}><div className={styles.storyTop}><span>{active.icon} {active.name}</span><Link href={active.href}>Open Island →</Link></div><h1>{active.title}</h1><p>{active.description}</p></div>
        </div>
        <Link className={styles.enter} href="/home">Enter Store <span>→</span></Link>
        <nav className={styles.chips} aria-label="Switch islands">{islands.map((island) => <button key={island.id} type="button" onClick={() => setActiveId(island.id)} aria-pressed={activeId === island.id}>{island.icon} {island.short}</button>)}</nav>
      </aside>
    </main>
  );
}
