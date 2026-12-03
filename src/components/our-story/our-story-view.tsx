"use client";

import Link from "next/link";
import { useState } from "react";
import { FeaturedArtistPortrait } from "@/components/home/story-illustrations";
import { CloudLayer, CornerAccents, CrafterMascotArt, PetalField } from "@/components/home/store-illustrations";
import styles from "./our-story.module.css";

const BENCH = {
  tulips: { label: "🌷 Tulips", title: "Pastel Tulip Bouquet", subtitle: "12 hand-shaped chenille tulips wrapped in blush Korean paper & satin bow.", time: "Hand-twisted · 45 mins", kind: 0 },
  bunny: { label: "🧸 Bunny", title: "Pocket Bunny Amigurumi", subtitle: "Crocheted with soft cotton yarn and finished with a tiny satin bow.", time: "Crocheted · 2.5 hrs", kind: 1 },
  hamper: { label: "💌 Hamper", title: "Wax-Sealed Keepsake Box", subtitle: "Dried baby’s breath, a handwritten note and a ribbon wrap.", time: "Prepared to order", kind: 2 },
} as const;
type BenchKey = keyof typeof BENCH;

function MoodArt({ kind }: { kind: number }) {
  return <svg viewBox="0 0 180 130" className={styles.moodArt} aria-hidden="true">
    {kind===0&&<><path d="M62 90h56l-7 31H69z" fill="#ecd5c5"/><path d="M90 91V32m-1 48L60 50m35 31 24-35" stroke="#74936c" strokeWidth="4"/><g fill="#ed9ab6"><path d="M78 39q12-26 24 0-12 18-24 0"/><path d="M48 54q12-26 24 0-12 17-24 0"/><path d="M105 49q12-25 24 0-12 17-24 0"/></g><circle cx="42" cy="97" r="5" fill="#f4d383"/><circle cx="134" cy="101" r="7" fill="#dfb7ce"/><circle cx="142" cy="89" r="4" fill="#f4d383"/></>}
    {kind===1&&<><path d="M47 55 43 20q20 1 28 31m36 0q8-30 28-31l-5 37" fill="#f5cad8" stroke="#d58ba5" strokeWidth="3"/><circle cx="90" cy="62" r="31" fill="#fff6f1" stroke="#d58ba5" strokeWidth="3"/><path d="M64 83q26-12 52 0v24q-26 19-52 0z" fill="#f5cad8"/><circle cx="80" cy="63" r="2.5" fill="#49313b"/><circle cx="100" cy="63" r="2.5" fill="#49313b"/><path d="M84 74q6 5 12 0" fill="none" stroke="#b4695c" strokeWidth="2"/><path d="M113 98q24-12 30 5" fill="none" stroke="#b96a82" strokeWidth="3"/></>}
    {kind===2&&<><rect x="44" y="39" width="92" height="69" rx="8" fill="#d8b794"/><path d="M44 49h92M90 39v69" stroke="#be9875" strokeWidth="3"/><path d="M90 41q-23-28-36-13 8 27 36 19 28 8 36-19-13-15-36 13z" fill="#ed9ab6"/><path d="M90 51v29" stroke="#d37695" strokeWidth="8"/><circle cx="90" cy="68" r="8" fill="#b96a82"/><path d="M86 68q4-6 8 0-4 7-8 0" fill="#fff"/></>}
  </svg>;
}

export function OurStoryView() {
  const [benchKey, setBenchKey] = useState<BenchKey>("tulips");
  const item = BENCH[benchKey];
  return <main className={styles.page}>

    <div className={styles.sky}><div className={styles.atmosphere}><CloudLayer/><PetalField/><CornerAccents/></div>


      <div className={styles.content}>
        <section className={styles.hero}>
          <article className={styles.storyCard}><span className={styles.eyebrow}>✧ OUR STORY ✧</span><h1>Small things, <em>shaped by hand</em> in Delhi.</h1><p className={styles.script}>~ Every petal, bead &amp; ribbon tells a story ~</p><p className={styles.origin}>Amaira Handcraft Creation began as a quiet corner table filled with pastel chenille stems, beads, ribbons and handwritten notes. Every bouquet, evil-eye charm and gift box is still crafted in small batches with patience and care—made to turn ordinary days into keepsakes that never fade.</p><div className={styles.signature}><span className={styles.seal}>♡</span><div><strong>With love, Amaira Atelier ♡</strong><small>Handcrafted in small batches · New Delhi, India</small></div></div><div className={styles.storyTags}><span>100% Handmade</span><span>Est. in Delhi 🌸</span></div></article>

          <div className={styles.moodboard} aria-label="A scrapbook of the Amaira studio">
            <span className={styles.boardLabel}>✨ Studio Moodboard</span>
            <figure className={`${styles.polaroid} ${styles.polaroidOne}`}><span className={styles.tapePink}/><div className={styles.polaroidArt}><MoodArt kind={0}/></div><figcaption>Pastel Chenille Table</figcaption></figure>
            <figure className={`${styles.polaroid} ${styles.polaroidTwo}`}><span className={styles.tapeLilac}/><div className={styles.polaroidArt}><MoodArt kind={1}/></div><figcaption>Wax-Sealed Notes</figcaption></figure>
            <figure className={`${styles.polaroid} ${styles.polaroidThree}`}><span className={styles.tapePink}/><div className={styles.polaroidArt}><MoodArt kind={2}/></div><figcaption>Wrapped in Silk Ribbon</figcaption></figure>
            <span className={styles.batchBadge}>🌷 100% Small Batch</span>
          </div>
        </section>

        <section className={styles.pillars} aria-label="What makes Amaira special">
          <article className={styles.pillar}><span className={styles.pillarIcon}>🌷</span><small>01 · KEEPSAKE FLORALS</small><h2>Forever blooms</h2><p>Hand-twisted pipe-cleaner tulips, sunflowers and daisies wrapped in tissue and satin ribbon so gifts never wilt.</p><Link href="/shop">Discover the blooms →</Link></article>
          <article className={styles.pillar}><span className={styles.pillarIcon}>🎀</span><small>02 · BESPOKE STUDIO</small><h2>Made to order</h2><p>Choose your colours, initials and keepsakes for birthdays, anniversaries and festivals.</p><Link href="/custom-gifts">Create a custom gift →</Link></article>
          <article className={styles.pillar}><span className={styles.pillarIcon}>🛵</span><small>03 · DELHI EXPRESS</small><h2>Same-day in Delhi</h2><p>Ready-to-ship pieces can be delivered same-day within Delhi via Porter, subject to availability.</p><Link href="/shop">Find ready-to-ship gifts →</Link></article>
        </section>

        <section className={styles.artistSection}><div className={styles.sectionHeading}><span/> <b>✿</b> <h2>Meet Our Artists</h2><span/></div>
          <article className={styles.artistCard}><div className={styles.artistBio}><div className={styles.portrait}><FeaturedArtistPortrait/><span>Lead Maker 🌸</span></div><div className={styles.artistCopy}><h3>Riya Sharma <i>· Crochet &amp; Floral Artist</i></h3><p>Riya shapes Amaira’s signature crochet bouquets, pastel amigurumi keepsakes and ribbon-tied gift hampers from our Delhi studio.</p><div className={styles.artistLinks}><Link href="/shop">Explore Flower Garden →</Link><Link href="/custom-gifts">Request a Custom Piece</Link></div></div></div>
            <div className={styles.bench}><div className={styles.benchHead}><b>RIYA’S STUDIO BENCH ✨</b><span>{item.time}</span></div><div className={styles.benchPreview}><div className={styles.benchArt}><MoodArt kind={item.kind}/></div><div><strong>{item.title}</strong><p>{item.subtitle}</p></div></div><div className={styles.benchButtons}>{(Object.keys(BENCH) as BenchKey[]).map((key)=><button type="button" key={key} aria-pressed={benchKey===key} className={benchKey===key?styles.benchActive:""} onClick={()=>setBenchKey(key)}>{BENCH[key].label}</button>)}</div></div>
          </article>
        </section>
      </div>
      <div className={styles.mascot}><span><CrafterMascotArt/></span><div>Can’t find what you’re looking for?<br/><b>Ask us to make it! 💌</b><i/></div></div>
    </div>
  </main>;
}
