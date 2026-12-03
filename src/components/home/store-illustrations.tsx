import type { IslandId } from "./destinations";
import styles from "./store-view.module.css";

/** Slowly rotating golden sunburst behind the arched diorama island. */
export function SunburstRays() {
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg
      viewBox="0 0 400 400"
      className={styles.sunburst}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="rayGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE9B8" stopOpacity="0.9" />
          <stop offset="70%" stopColor="#F9D48C" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F9D48C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g>
        {rays.map((deg) => (
          <path
            key={deg}
            d="M200 200 L182 8 L218 8 Z"
            fill="#F6CE86"
            opacity="0.4"
            transform={`rotate(${deg} 200 200)`}
          />
        ))}
        <circle cx="200" cy="200" r="130" fill="url(#rayGlow)" />
      </g>
    </svg>
  );
}

/** Floating cottage island — the storybook centrepiece of the arched window. */
export function CottageIslandArt() {
  return (
    <svg
      viewBox="0 0 440 340"
      className={styles.cottage}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A8C48E" />
          <stop offset="100%" stopColor="#7E9E68" />
        </linearGradient>
        <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B98B6E" />
          <stop offset="60%" stopColor="#9C6F55" />
          <stop offset="100%" stopColor="#7A5443" />
        </linearGradient>
        <linearGradient id="roofPink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2A4BC" />
          <stop offset="100%" stopColor="#D9738F" />
        </linearGradient>
        <linearGradient id="wallCream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF6EA" />
          <stop offset="100%" stopColor="#F6E3CE" />
        </linearGradient>
        <radialGradient id="windowGlow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#FFF3C4" />
          <stop offset="100%" stopColor="#FFD98A" />
        </radialGradient>
        <linearGradient id="waterfall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D8F0F7" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#BFE4F2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="silkBow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FAD5E2" />
          <stop offset="55%" stopColor="#E698B4" />
          <stop offset="100%" stopColor="#C96C8C" />
        </linearGradient>
      </defs>

      {/* Waterfalls spilling off the island edge */}
      <path d="M104 196 Q100 244 108 288 Q116 244 114 196 Z" fill="url(#waterfall)" />
      <path d="M330 198 Q336 240 328 276 Q320 240 324 198 Z" fill="url(#waterfall)" />

      {/* Rocky underside of the floating island */}
      <path
        d="M48 186 C58 252 128 314 220 316 C312 314 384 250 392 186 C358 214 300 230 220 230 C140 230 82 214 48 186 Z"
        fill="url(#soil)"
      />
      <path d="M150 250 C166 272 184 288 204 296 C182 292 160 274 144 254 Z" fill="#6E4A3B" opacity="0.55" />
      <path d="M268 254 C288 272 306 284 322 290 C300 290 276 278 258 260 Z" fill="#6E4A3B" opacity="0.45" />

      {/* Mossy meadow top */}
      <ellipse cx="220" cy="188" rx="174" ry="46" fill="url(#meadow)" />
      <ellipse cx="220" cy="182" rx="174" ry="42" fill="#93B47B" />

      {/* Little path to the door */}
      <path d="M214 216 Q218 198 226 186 Q232 198 232 216 Z" fill="#EBD9BE" />
      <circle cx="220" cy="210" r="4" fill="#DCC6A6" />
      <circle cx="224" cy="198" r="3.4" fill="#DCC6A6" />

      {/* Cottage body */}
      <rect x="176" y="128" width="90" height="62" rx="7" fill="url(#wallCream)" />
      <rect x="176" y="128" width="90" height="62" rx="7" fill="none" stroke="#E3C9A8" strokeWidth="2" />
      {/* Roof */}
      <path d="M164 134 L221 88 L278 134 Z" fill="url(#roofPink)" />
      <path d="M164 134 L221 88 L278 134 Z" fill="none" stroke="#C9617F" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M221 88 L221 134" stroke="#E98FAA" strokeWidth="2" opacity="0.6" />
      {/* Chimney */}
      <rect x="246" y="98" width="16" height="24" rx="3" fill="#E8C7A6" stroke="#CBA07E" strokeWidth="1.6" />
      {/* Door */}
      <path d="M210 190 L210 160 Q231 160 231 190 Z" fill="#8C5B4D" />
      <path d="M210 190 L210 160 Q231 160 231 190 Z" fill="none" stroke="#6E453A" strokeWidth="2" />
      <circle cx="226" cy="176" r="2.4" fill="#F6CE86" />
      {/* Glowing windows */}
      <rect x="186" y="146" width="18" height="18" rx="4" fill="url(#windowGlow)" stroke="#D9A96F" strokeWidth="2" />
      <rect x="240" y="146" width="18" height="18" rx="4" fill="url(#windowGlow)" stroke="#D9A96F" strokeWidth="2" />
      <path d="M195 146 L195 164 M186 155 L204 155 M249 146 L249 164 M240 155 L258 155" stroke="#D9A96F" strokeWidth="1.6" />

      {/* Pink satin ribbon bow on the roof peak */}
      <g transform="translate(221 86)">
        <path d="M0 0 C-24 -18 -34 4 -9 11 Z" fill="url(#silkBow)" />
        <path d="M0 0 C24 -18 34 4 9 11 Z" fill="url(#silkBow)" />
        <path d="M-4 7 C-12 24 -18 38 -24 46 L-9 41 Z" fill="#D981A0" />
        <path d="M4 7 C12 24 18 38 24 46 L9 41 Z" fill="#E38FAD" />
        <circle cx="0" cy="4" r="7" fill="#E997B4" stroke="#FFF0F3" strokeWidth="1.5" />
      </g>

      {/* Cherry blossom tree — left */}
      <g>
        <path d="M118 186 C114 164 112 150 116 136" stroke="#8A6A52" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M116 150 C106 144 100 140 94 138" stroke="#8A6A52" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <circle cx="98" cy="126" r="19" fill="#F6B8CE" />
        <circle cx="124" cy="118" r="22" fill="#F2A6C0" />
        <circle cx="140" cy="136" r="16" fill="#F8C8DA" />
        <circle cx="112" cy="140" r="15" fill="#EF9BB7" />
        <circle cx="130" cy="132" r="6" fill="#FDE3EC" opacity="0.8" />
        <circle cx="104" cy="122" r="5" fill="#FDE3EC" opacity="0.7" />
      </g>

      {/* Cherry blossom tree — right */}
      <g>
        <path d="M334 188 C338 166 340 152 336 138" stroke="#8A6A52" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M337 152 C347 146 354 142 360 140" stroke="#8A6A52" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <circle cx="356" cy="128" r="19" fill="#F2A6C0" />
        <circle cx="330" cy="120" r="21" fill="#F6B8CE" />
        <circle cx="314" cy="138" r="15" fill="#EF9BB7" />
        <circle cx="344" cy="142" r="15" fill="#F8C8DA" />
        <circle cx="338" cy="130" r="6" fill="#FDE3EC" opacity="0.8" />
        <circle cx="358" cy="124" r="5" fill="#FDE3EC" opacity="0.7" />
      </g>

      {/* Scattered meadow flowers */}
      {[
        { x: 92, y: 196, c: "#F49AB8" },
        { x: 148, y: 208, c: "#F7C77E" },
        { x: 300, y: 206, c: "#C9A8E2" },
        { x: 348, y: 194, c: "#F49AB8" },
        { x: 176, y: 214, c: "#FFF0F3" },
        { x: 268, y: 214, c: "#F7C77E" },
      ].map((f) => (
        <g key={`${f.x}-${f.y}`}>
          <circle cx={f.x} cy={f.y} r="5" fill={f.c} />
          <circle cx={f.x} cy={f.y} r="2.2" fill="#FFF6E8" />
        </g>
      ))}

      {/* Drifting petal beside the island */}
      <path d="M382 96 C392 88 402 96 394 106 C388 112 380 106 382 96 Z" fill="#F6B8CE" opacity="0.9" />
      <path d="M56 92 C64 84 74 92 66 100 C60 106 54 100 56 92 Z" fill="#F2A6C0" opacity="0.85" />
    </svg>
  );
}

type PetalSpec = { left: string; delay: string; duration: string; scale: number; sway: string };

const PETALS: PetalSpec[] = [
  { left: "6%", delay: "0s", duration: "14s", scale: 1, sway: "60px" },
  { left: "18%", delay: "2.5s", duration: "17s", scale: 0.75, sway: "-45px" },
  { left: "32%", delay: "5s", duration: "15s", scale: 1.15, sway: "70px" },
  { left: "47%", delay: "1s", duration: "18s", scale: 0.8, sway: "-60px" },
  { left: "61%", delay: "4s", duration: "14.5s", scale: 1, sway: "50px" },
  { left: "74%", delay: "6.5s", duration: "16.5s", scale: 0.7, sway: "-55px" },
  { left: "86%", delay: "3s", duration: "15.5s", scale: 1.1, sway: "65px" },
  { left: "94%", delay: "7.5s", duration: "17.5s", scale: 0.85, sway: "-40px" },
];

/** Drifting cherry-blossom petal layer for the storybook sky. */
export function PetalField() {
  return (
    <div className={styles.petals} aria-hidden="true">
      {PETALS.map((petal, i) => (
        <span
          key={i}
          className={styles.petal}
          style={
            {
              left: petal.left,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              "--petal-sway": petal.sway,
              "--petal-scale": petal.scale,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" width="18" height="18" focusable="false">
            <path
              d="M12 2 C18 6 20 13 14 19 C11 21 8 20 7 17 C4 13 6 6 12 2 Z"
              fill="#F4A9C2"
              opacity="0.75"
            />
            <path d="M12 4 C15 8 16 13 13 17" stroke="#FBD9E5" strokeWidth="1.4" fill="none" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Soft drifting cloud silhouettes. */
export function CloudLayer() {
  return (
    <div className={styles.clouds} aria-hidden="true">
      <svg className={`${styles.cloud} ${styles.cloudA}`} viewBox="0 0 220 70" focusable="false">
        <path
          d="M24 56 C10 56 4 46 12 38 C10 26 26 18 38 26 C46 12 72 12 80 26 C96 18 118 28 114 42 C126 44 128 58 112 58 Z"
          fill="#FFFFFF"
          opacity="0.75"
        />
      </svg>
      <svg className={`${styles.cloud} ${styles.cloudB}`} viewBox="0 0 220 70" focusable="false">
        <path
          d="M24 56 C10 56 4 46 12 38 C10 26 26 18 38 26 C46 12 72 12 80 26 C96 18 118 28 114 42 C126 44 128 58 112 58 Z"
          fill="#FFFFFF"
          opacity="0.6"
        />
      </svg>
      <svg className={`${styles.cloud} ${styles.cloudC}`} viewBox="0 0 220 70" focusable="false">
        <path
          d="M24 56 C10 56 4 46 12 38 C10 26 26 18 38 26 C46 12 72 12 80 26 C96 18 118 28 114 42 C126 44 128 58 112 58 Z"
          fill="#FFFDF8"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}

/** Top-left blossom cluster and top-right satin ribbon accents. */
export function CornerAccents() {
  return (
    <div className={styles.corners} aria-hidden="true">
      <svg className={`${styles.corner} ${styles.cornerBlossom}`} viewBox="0 0 220 200" focusable="false">
        <defs>
          <radialGradient id="cornerRose" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE6EE" />
            <stop offset="55%" stopColor="#EFA8BF" />
            <stop offset="100%" stopColor="#C96D8C" />
          </radialGradient>
        </defs>
        <path d="M8 0 C16 56 34 100 26 168" stroke="#7A8E69" strokeWidth="3.5" fill="none" />
        <path d="M34 6 C66 40 100 46 140 32" stroke="#879B74" strokeWidth="2.6" fill="none" />
        <ellipse cx="44" cy="66" rx="16" ry="7" transform="rotate(-32 44 66)" fill="#98AA83" />
        <ellipse cx="20" cy="116" rx="14" ry="6.5" transform="rotate(28 20 116)" fill="#A6AD91" />
        <ellipse cx="84" cy="42" rx="13" ry="6" transform="rotate(18 84 42)" fill="#8B9E78" />
        <circle cx="22" cy="28" r="19" fill="url(#cornerRose)" />
        <circle cx="22" cy="28" r="9" fill="#DA7D9C" opacity="0.65" />
        <circle cx="64" cy="22" r="14" fill="url(#cornerRose)" />
        <circle cx="18" cy="76" r="16" fill="url(#cornerRose)" />
        <circle cx="104" cy="34" r="10" fill="#F6BED0" />
        <circle cx="24" cy="128" r="12" fill="url(#cornerRose)" />
        <g transform="translate(46, 74) rotate(-18)">
          <path d="M0 0 C-24 -19 -34 3 -8 11 Z" fill="#E99AB5" />
          <path d="M0 0 C24 -19 34 3 8 11 Z" fill="#E99AB5" />
          <path d="M-3 6 C-11 24 -17 38 -22 46 L-9 41 Z" fill="#D7809E" />
          <path d="M3 6 C11 24 17 38 22 46 L9 41 Z" fill="#D7809E" />
          <circle cx="0" cy="4" r="7" fill="#F6C1D3" stroke="#FFF0F3" strokeWidth="1.4" />
        </g>
      </svg>

      <svg className={`${styles.corner} ${styles.cornerRibbon}`} viewBox="0 0 200 170" focusable="false">
        <defs>
          <linearGradient id="ribbonSilk" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAD5E2" />
            <stop offset="55%" stopColor="#E698B4" />
            <stop offset="100%" stopColor="#C96C8C" />
          </linearGradient>
        </defs>
        <path d="M200 8 C160 26 138 58 132 104" stroke="url(#ribbonSilk)" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d="M200 30 C172 44 156 70 152 106" stroke="#F8C4D6" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.8" />
        <g transform="translate(130 112) rotate(14)">
          <path d="M0 0 C-30 -22 -42 6 -10 15 Z" fill="url(#ribbonSilk)" />
          <path d="M0 0 C30 -22 42 6 10 15 Z" fill="url(#ribbonSilk)" />
          <path d="M-5 10 C-15 32 -23 50 -30 60 L-13 53 Z" fill="#D981A0" />
          <path d="M5 10 C15 32 23 50 30 60 L13 53 Z" fill="#E38FAD" />
          <circle cx="0" cy="7" r="10" fill="#E997B4" stroke="#FFF0F3" strokeWidth="1.8" />
        </g>
      </svg>
    </div>
  );
}

/** Small satin bow used on the "Handcrafted Boutique" badge. */
export function BowBadgeArt({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.68} viewBox="0 0 52 34" aria-hidden="true" focusable="false">
      <path d="M26 14 C12 2 4 16 22 20 Z" fill="#E99AB5" />
      <path d="M26 14 C40 2 48 16 30 20 Z" fill="#E99AB5" />
      <path d="M23 18 L15 32 L21 29 L26 19 Z" fill="#D7809E" />
      <path d="M29 18 L37 32 L31 29 L26 19 Z" fill="#D7809E" />
      <circle cx="26" cy="16" r="5" fill="#F6C1D3" stroke="#FFF0F3" strokeWidth="1.4" />
    </svg>
  );
}

/** Pastel delivery scooter for the delivery information card. */
export function DeliveryScooterArt() {
  return (
    <svg viewBox="0 0 120 78" width="96" height="62" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="scooterBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6B8CE" />
          <stop offset="100%" stopColor="#E587A6" />
        </linearGradient>
      </defs>
      {/* Speed lines */}
      <path d="M6 34 L26 34 M2 46 L20 46 M10 58 L24 58" stroke="#F2CEDB" strokeWidth="4" strokeLinecap="round" />
      {/* Parcel box */}
      <rect x="34" y="20" width="30" height="24" rx="4" fill="#FFF3E4" stroke="#E0B98F" strokeWidth="2.5" />
      <path d="M49 20 L49 44 M34 30 L64 30" stroke="#E0B98F" strokeWidth="2.5" />
      <path d="M49 20 C44 12 38 17 46 21 Z" fill="#E587A6" />
      <path d="M49 20 C54 12 60 17 52 21 Z" fill="#F0A5BE" />
      {/* Scooter body */}
      <path d="M62 56 C62 44 70 40 82 40 L94 40 C100 40 104 44 104 50 L104 56 Z" fill="url(#scooterBody)" />
      <path d="M70 40 L74 26 L92 26" stroke="#C9617F" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="86" y="20" width="14" height="8" rx="3" fill="#FFE6A3" stroke="#D9A96F" strokeWidth="2" />
      {/* Wheels */}
      <circle cx="70" cy="60" r="11" fill="#3A202B" />
      <circle cx="70" cy="60" r="5" fill="#F6E3CE" />
      <circle cx="100" cy="60" r="11" fill="#3A202B" />
      <circle cx="100" cy="60" r="5" fill="#F6E3CE" />
      {/* Ground shadow */}
      <ellipse cx="86" cy="73" rx="34" ry="4" fill="#E8CBD6" opacity="0.7" />
    </svg>
  );
}

/** Friendly crafter mascot for the speech-bubble pill. */
export function CrafterMascotArt() {
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mascotBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCE7EE" />
          <stop offset="100%" stopColor="#F6D5C4" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="url(#mascotBg)" />
      {/* Hair */}
      <path d="M16 34 C14 16 50 16 48 34 C50 46 44 50 40 48 C42 40 40 30 32 30 C24 30 22 40 24 48 C20 50 14 46 16 34 Z" fill="#4A2E24" />
      {/* Face */}
      <circle cx="32" cy="34" r="13" fill="#F2C9AE" />
      <circle cx="27.5" cy="33" r="1.6" fill="#3A202B" />
      <circle cx="36.5" cy="33" r="1.6" fill="#3A202B" />
      <path d="M29 39 Q32 42 35 39" stroke="#B4695C" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="37.5" r="2.6" fill="#F2A0B8" opacity="0.6" />
      <circle cx="40" cy="37.5" r="2.6" fill="#F2A0B8" opacity="0.6" />
      {/* Pink bow */}
      <path d="M40 18 C48 12 52 22 44 24 Z" fill="#EF8FAE" />
      <path d="M44 20 C52 16 54 26 46 27 Z" fill="#E57A9D" />
      <circle cx="44" cy="22" r="3" fill="#F6C1D3" />
      {/* Yarn ball in hand */}
      <circle cx="46" cy="50" r="8" fill="#F49AB8" />
      <path d="M40 50 Q46 45 52 50 M41 54 Q46 49 51 54 M46 42 Q43 50 46 58" stroke="#FDE3EC" strokeWidth="1.6" fill="none" />
      <path d="M52 50 C58 48 60 52 58 56" stroke="#F49AB8" strokeWidth="2" fill="none" />
    </svg>
  );
}

/** Mini charm thumbnails for the featured artist card. */
export function CharmThumbArt({ id }: { id: 0 | 1 | 2 }) {
  if (id === 0) {
    return (
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true" focusable="false">
        <rect width="48" height="48" rx="14" fill="#FFF2F5" />
        <path d="M18 26 L30 26 L27 40 L21 40 Z" fill="#F2C6D4" stroke="#B67A8E" strokeWidth="1.4" />
        <circle cx="16" cy="18" r="5.5" fill="#F49AB8" />
        <circle cx="24" cy="14" r="6" fill="#F7C77E" />
        <circle cx="31" cy="19" r="5" fill="#E884A4" />
        <circle cx="24" cy="20" r="4.5" fill="#FAD2E0" />
      </svg>
    );
  }
  if (id === 1) {
    return (
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true" focusable="false">
        <rect width="48" height="48" rx="14" fill="#FDF0F4" />
        <path d="M24 24 C12 13 6 27 21 30 Z" fill="#E598B2" />
        <path d="M24 24 C36 13 42 27 27 30 Z" fill="#E598B2" />
        <path d="M21 30 L14 43 L21 40 L24 31 Z" fill="#D5829F" />
        <path d="M27 30 L34 43 L27 40 L24 31 Z" fill="#D5829F" />
        <circle cx="24" cy="27" r="5" fill="#F6BFD1" stroke="#FFF" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="14" fill="#FFF8EC" />
      <rect x="15" y="17" width="18" height="19" rx="3" fill="#FAD2E0" stroke="#C96D8C" strokeWidth="1.4" />
      <rect x="13" y="13" width="22" height="6" rx="2" fill="#F5B4CA" stroke="#C96D8C" strokeWidth="1.4" />
      <rect x="22" y="13" width="4" height="23" fill="#D95F84" />
      <path d="M24 13 C18 6 14 12 22 13 Z" fill="#E36E93" />
      <path d="M24 13 C30 6 34 12 26 13 Z" fill="#E36E93" />
    </svg>
  );
}

/** Icon chip used by the discovery rows. */
export function DiscoveryChipArt({ kind }: { kind: "new" | "trending" | "limited" }) {
  if (kind === "new") {
    return (
      <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
        <rect width="40" height="40" rx="12" fill="#FCE7EE" />
        <path d="M20 9 L22.4 16.2 L30 16.2 L23.8 20.6 L26.2 28 L20 23.4 L13.8 28 L16.2 20.6 L10 16.2 L17.6 16.2 Z" fill="#E884A6" />
      </svg>
    );
  }
  if (kind === "trending") {
    return (
      <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
        <rect width="40" height="40" rx="12" fill="#FFF3DE" />
        <path d="M12 26 L18 18 L23 23 L29 13" stroke="#E8A33D" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 13 L29 13 L29 18" stroke="#E8A33D" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="12" fill="#EFE6FA" />
      <path d="M20 10 C24 15 25 21 20 27 C15 21 16 15 20 10 Z" fill="#9B7BD4" />
      <circle cx="20" cy="30" r="2.4" fill="#9B7BD4" />
    </svg>
  );
}

/** Fallback art for shelf products when no image exists. */
export function ShelfFallbackArt({ id }: { id: IslandId | "gift" }) {
  if (id === "flower-garden") {
    return (
      <svg viewBox="0 0 240 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="240" height="240" fill="#FFF2F5" />
        <path d="M92 138 L148 138 L138 214 L102 214 Z" fill="#F4B5C8" />
        <rect x="94" y="152" width="52" height="10" fill="#E688A8" />
        <circle cx="94" cy="112" r="22" fill="#E884A6" />
        <circle cx="124" cy="92" r="24" fill="#F6C873" />
        <circle cx="150" cy="114" r="21" fill="#C9A8E2" />
        <circle cx="122" cy="120" r="19" fill="#FAD2E0" />
        <circle cx="124" cy="92" r="6" fill="#8C593B" />
      </svg>
    );
  }
  if (id === "jewellery-studio") {
    return (
      <svg viewBox="0 0 240 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="240" height="240" fill="#FDF0F4" />
        <circle cx="120" cy="96" r="44" fill="none" stroke="#E8A33D" strokeWidth="7" />
        <path d="M76 96 Q120 152 164 96" stroke="#E8A33D" strokeWidth="7" fill="none" />
        <circle cx="120" cy="140" r="14" fill="#F49AB8" />
        <circle cx="98" cy="124" r="8" fill="#F7C77E" />
        <circle cx="142" cy="124" r="8" fill="#F7C77E" />
        <path d="M60 190 L180 190" stroke="#EFC9D6" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "art-craft-studio") {
    return (
      <svg viewBox="0 0 240 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="240" height="240" fill="#FFF8EC" />
        <rect x="70" y="74" width="100" height="100" rx="16" fill="#FAD2E0" stroke="#C96D8C" strokeWidth="4" />
        <rect x="60" y="58" width="120" height="30" rx="10" fill="#F5B4CA" stroke="#C96D8C" strokeWidth="4" />
        <rect x="112" y="58" width="16" height="116" fill="#D95F84" />
        <path d="M120 58 C96 30 78 52 112 60 Z" fill="#E36E93" />
        <path d="M120 58 C144 30 162 52 128 60 Z" fill="#E36E93" />
      </svg>
    );
  }
  if (id === "gift-village") {
    return (
      <svg viewBox="0 0 240 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="240" height="240" fill="#FFF2F5" />
        <rect x="62" y="106" width="116" height="82" rx="10" fill="#FAD2E0" stroke="#DF9BB1" strokeWidth="4" />
        <rect x="54" y="84" width="132" height="30" rx="9" fill="#F4B8CB" stroke="#DF9BB1" strokeWidth="4" />
        <rect x="112" y="84" width="16" height="104" fill="#E589A8" />
        <path d="M120 84 C88 50 74 84 110 88 Z" fill="#F39BB7" />
        <path d="M120 84 C152 50 166 84 130 88 Z" fill="#F39BB7" />
        <circle cx="120" cy="84" r="11" fill="#DE7699" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="240" height="240" fill="#FDF4F6" />
      <ellipse cx="120" cy="176" rx="80" ry="20" fill="#EFC9D6" />
      <rect x="84" y="96" width="72" height="80" rx="8" fill="#FFF6EA" stroke="#E3C9A8" strokeWidth="4" />
      <path d="M74 104 L120 64 L166 104 Z" fill="#F2A4BC" />
      <rect x="112" y="128" width="16" height="48" rx="4" fill="#8C5B4D" />
      <circle cx="98" cy="122" r="9" fill="#FFE6A3" stroke="#D9A96F" strokeWidth="3" />
      <circle cx="142" cy="122" r="9" fill="#FFE6A3" stroke="#D9A96F" strokeWidth="3" />
    </svg>
  );
}

/** Pastel mini-icons for the floating craft charm orbs on the /home hero strip. */
export function CharmOrbIcon({ kind }: { kind: "crochet" | "resin" | "gift" }) {
  if (kind === "crochet") {
    return (
      <svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true" focusable="false">
        {/* yarn ball */}
        <circle cx="17" cy="25" r="12" fill="#F6C873" />
        <path
          d="M6 23 Q17 16 28 23 M7 29 Q17 36 27 28 M17 13 Q12 25 17 37 M11 15 Q22 25 11 35"
          stroke="#E8A33D"
          strokeWidth="1.5"
          fill="none"
        />
        <path d="M28 30 C34 34 36 40 33 43" stroke="#F6C873" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* tulip */}
        <path d="M38 43 L38 31" stroke="#7E9E68" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M38 34 C34 36 32 40 33 43 C36 43 38 40 38 37" fill="#93B47B" />
        <path
          d="M34 29 C34 23 40 21 42 26 C44 21 49 24 47 29 C47 33 43 35 41 33 C38 35 34 33 34 29 Z"
          fill="#F49AB8"
        />
      </svg>
    );
  }
  if (kind === "resin") {
    return (
      <svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true" focusable="false">
        {/* chain */}
        <path d="M17 11 Q24 2 31 11" stroke="#D9B77A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* locket */}
        <circle cx="24" cy="27" r="15" fill="#EAF6F3" stroke="#9FC9C0" strokeWidth="2.4" />
        <path
          d="M15 19 A15 15 0 0 1 27 13"
          stroke="#FFFFFF"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.85"
        />
        {/* pressed flower */}
        <path d="M24 37 L24 27" stroke="#7E9E68" strokeWidth="1.8" strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            cx="24"
            cy="19"
            rx="3.3"
            ry="5"
            fill="#F2A6C0"
            transform={`rotate(${a} 24 24)`}
          />
        ))}
        <circle cx="24" cy="24" r="3.6" fill="#F4B13E" />
        <path d="M24 33 C21 31 18.5 33 19.5 35.5 C22 36.5 24 35 24 33" fill="#93B47B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" width="36" height="36" aria-hidden="true" focusable="false">
      {/* envelope */}
      <rect x="7" y="17" width="34" height="23" rx="4.5" fill="#FFF6EA" stroke="#E0B98F" strokeWidth="2.2" />
      <path
        d="M7.5 20 L24 31.5 L40.5 20"
        stroke="#E0B98F"
        strokeWidth="2.2"
        fill="none"
        strokeLinejoin="round"
      />
      {/* wax seal */}
      <circle cx="24" cy="31" r="6.2" fill="#D95F84" />
      <circle cx="24" cy="31" r="3" fill="#EC93B0" />
      {/* bow */}
      <path d="M24 17 C20 11 15 13.5 19 17 Z" fill="#EF8FAE" />
      <path d="M24 17 C28 11 33 13.5 29 17 Z" fill="#F2A6C0" />
      <circle cx="24" cy="16" r="2" fill="#F6C1D3" />
    </svg>
  );
}

const CHARM_PETALS: { left: string; top: string; rotate: string; delay: string }[] = [
  { left: "7%", top: "20%", rotate: "18deg", delay: "-1.2s" },
  { left: "24%", top: "68%", rotate: "-26deg", delay: "-3.4s" },
  { left: "46%", top: "12%", rotate: "34deg", delay: "-6.1s" },
  { left: "63%", top: "76%", rotate: "-14deg", delay: "-2.2s" },
  { left: "84%", top: "24%", rotate: "28deg", delay: "-5s" },
  { left: "92%", top: "64%", rotate: "-32deg", delay: "-7.3s" },
];

/** Soft pastel cloud & sakura petal backdrop for the floating craft-charms strip. */
export function CharmsBackdrop() {
  return (
    <div className={styles.charmsBackdrop} aria-hidden="true">
      <svg
        className={`${styles.charmsCloud} ${styles.charmsCloudA}`}
        viewBox="0 0 200 66"
        focusable="false"
      >
        <path
          d="M34 52 C14 52 8 40 20 34 C18 20 42 14 52 26 C64 12 94 16 96 32 C112 26 128 38 122 52 Z"
          fill="#FFFFFF"
          opacity="0.9"
        />
        <path
          d="M120 56 C108 56 102 47 111 43 C110 33 127 29 134 38 C144 28 164 32 165 43 C176 39 187 47 183 56 Z"
          fill="#FFFFFF"
          opacity="0.7"
        />
      </svg>
      <svg
        className={`${styles.charmsCloud} ${styles.charmsCloudB}`}
        viewBox="0 0 220 70"
        focusable="false"
      >
        <path
          d="M40 56 C18 56 10 43 24 37 C22 21 50 15 61 28 C75 13 108 18 110 35 C128 28 146 41 139 56 Z"
          fill="#FFFFFF"
          opacity="0.85"
        />
        <path
          d="M138 60 C126 60 120 51 129 47 C128 37 145 33 152 42 C162 32 182 36 183 47 C194 43 205 51 201 60 Z"
          fill="#FFFFFF"
          opacity="0.65"
        />
      </svg>
      {CHARM_PETALS.map((p) => (
        <span
          key={`${p.left}-${p.top}`}
          className={styles.charmPetal}
          style={{
            left: p.left,
            top: p.top,
            transform: `rotate(${p.rotate})`,
            animationDelay: p.delay,
          }}
        >
          <svg viewBox="0 0 24 24" width="15" height="15" focusable="false">
            <path
              d="M12 2 C18 6 20.5 13 14.5 19.5 C11.5 22 8 21 6.5 17.5 C3.5 13 5.5 5.5 12 2 Z"
              fill="#F4A9C2"
              opacity="0.75"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
