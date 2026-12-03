import type { CollectionCardSpec, IslandId } from "./destinations";

export function BrandFlowerMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="7.5" r="5" fill="#EAB7C7" />
      <circle cx="24" cy="13.5" r="5" fill="#F29EB8" />
      <circle cx="21" cy="23" r="5" fill="#EAB7C7" />
      <circle cx="11" cy="23" r="5" fill="#F29EB8" />
      <circle cx="8" cy="13.5" r="5" fill="#EAB7C7" />
      <circle cx="16" cy="16" r="4.5" fill="#F4C77B" />
    </svg>
  );
}

export function CornerFloralGarland() {
  return (
    <svg
      viewBox="0 0 260 220"
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "min(230px, 34vw)",
        height: "auto",
        pointerEvents: "none",
        zIndex: 18,
      }}
    >
      <defs>
        <radialGradient id="roseGradA" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFE6EE" />
          <stop offset="55%" stopColor="#EFA8BF" />
          <stop offset="100%" stopColor="#C96D8C" />
        </radialGradient>
        <linearGradient id="bowSilk" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAD5E2" />
          <stop offset="55%" stopColor="#E698B4" />
          <stop offset="100%" stopColor="#C96C8C" />
        </linearGradient>
      </defs>
      {/* Sage vine stems & leaves */}
      <path d="M12 0 C18 68 38 118 28 195" stroke="#7A8E69" strokeWidth="3.5" fill="none" />
      <path d="M40 8 C75 45 112 52 156 36" stroke="#879B74" strokeWidth="2.8" fill="none" />
      <ellipse cx="48" cy="74" rx="18" ry="8" transform="rotate(-32 48 74)" fill="#98AA83" />
      <ellipse cx="20" cy="128" rx="16" ry="7.5" transform="rotate(28 20 128)" fill="#A6AD91" />
      <ellipse cx="92" cy="46" rx="15" ry="7" transform="rotate(18 92 46)" fill="#8B9E78" />
      <ellipse cx="64" cy="152" rx="14" ry="6.5" transform="rotate(-15 64 152)" fill="#95A781" />

      {/* Satin pink bow */}
      <g transform="translate(52, 82) rotate(-18)">
        <path d="M0 0 C-30 -24 -42 4 -10 14 Z" fill="url(#bowSilk)" />
        <path d="M0 0 C30 -24 42 4 10 14 Z" fill="url(#bowSilk)" />
        <path d="M-4 8 C-14 30 -22 48 -28 58 L-12 52 Z" fill="#D981A0" />
        <path d="M4 8 C14 30 22 48 28 58 L12 52 Z" fill="#E38FAD" />
        <circle cx="0" cy="5" r="9" fill="#E997B4" stroke="#FFF0F3" strokeWidth="1.5" />
      </g>

      {/* Roses */}
      <circle cx="24" cy="30" r="22" fill="url(#roseGradA)" />
      <circle cx="24" cy="30" r="11" fill="#DA7D9C" opacity="0.65" />
      <circle cx="72" cy="24" r="16" fill="url(#roseGradA)" />
      <circle cx="18" cy="84" r="19" fill="url(#roseGradA)" />
      <circle cx="116" cy="38" r="12" fill="#F6BED0" />
      <circle cx="26" cy="146" r="15" fill="url(#roseGradA)" />
      <circle cx="18" cy="184" r="10" fill="#F8DCE5" />
    </svg>
  );
}

export function TerraceGirlAndCat({ showSpeechBubble = true }: { showSpeechBubble?: boolean }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      {/* Floating glass speech bubble */}
      {showSpeechBubble ? (
        <div
          style={{
            position: "absolute",
            left: "34%",
            top: "8%",
            background: "rgba(255, 248, 250, 0.88)",
            backdropFilter: "blur(12px)",
            border: "1.5px solid rgba(255, 255, 255, 0.9)",
            borderRadius: "20px",
            padding: "10px 14px",
            boxShadow: "0 10px 26px rgba(73, 53, 47, 0.14)",
            fontFamily: "var(--font-sans)",
            fontSize: "11px",
            fontWeight: 600,
            color: "#49352F",
            width: 176,
            lineHeight: 1.45,
            textAlign: "center",
            zIndex: 4,
          }}
        >
          Pick an island, discover a little handmade magic ✨
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: -6,
              top: 20,
              width: 12,
              height: 12,
              background: "rgba(255, 248, 250, 0.88)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.9)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.9)",
              transform: "rotate(45deg)",
            }}
          />
        </div>
      ) : null}

      <svg
        viewBox="0 0 420 260"
        aria-hidden="true"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <linearGradient id="balustrade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF0EC" />
            <stop offset="100%" stopColor="#D9C1BE" />
          </linearGradient>
          <linearGradient id="pinkDress" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAD5E2" />
            <stop offset="60%" stopColor="#E9A3BA" />
            <stop offset="100%" stopColor="#D37E9C" />
          </linearGradient>
          <linearGradient id="hairBrown" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5D3A2E" />
            <stop offset="100%" stopColor="#3B231C" />
          </linearGradient>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5C0" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FFD27D" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFD27D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Stone garden terrace balustrade curving behind */}
        <path
          d="M-10 155 Q190 175 415 228 L415 265 L-10 265 Z"
          fill="#CBB1AE"
          opacity="0.55"
        />
        {/* Baluster pillars */}
        {[30, 72, 114, 156, 198, 240, 282, 324, 366].map((x, idx) => (
          <rect
            key={x}
            x={x}
            y={156 + idx * 5.2}
            width="14"
            height="48"
            rx="6"
            fill="url(#balustrade)"
            opacity="0.92"
          />
        ))}
        {/* Top curved rail */}
        <path
          d="M-10 144 Q195 166 415 218 L415 232 Q195 180 -10 158 Z"
          fill="url(#balustrade)"
        />
        {/* Warm stone terrace floor */}
        <path
          d="M-10 198 Q180 210 385 260 L-10 260 Z"
          fill="#DFC6C0"
        />

        {/* Stone lantern on right rail */}
        <circle cx="332" cy="176" r="32" fill="url(#lanternGlow)" />
        <rect x="326" y="182" width="12" height="16" rx="2" fill="#49352F" />
        <rect x="327" y="168" width="10" height="14" rx="2" fill="#FFE6A3" stroke="#49352F" strokeWidth="1.5" />
        <path d="M322 169 L332 160 L342 169 Z" fill="#49352F" />

        {/* Fluffy cream cat sitting beside the girl */}
        <g transform="translate(216, 152)">
          {/* Tail */}
          <path d="M26 36 C42 32 48 16 38 12" stroke="#F6E9DE" strokeWidth="9" strokeLinecap="round" fill="none" />
          {/* Body */}
          <ellipse cx="14" cy="28" rx="18" ry="18" fill="#FAF0E6" />
          {/* Head */}
          <circle cx="14" cy="8" r="13" fill="#FFF7EF" />
          {/* Ears */}
          <path d="M3 1 L6 -9 L12 0 Z" fill="#F2DFCF" />
          <path d="M16 0 L22 -9 L25 1 Z" fill="#F2DFCF" />
          <path d="M5 0 L7 -6 L11 -1 Z" fill="#F4B2C7" />
          <path d="M17 -1 L21 -6 L23 0 Z" fill="#F4B2C7" />
          {/* Pink collar bow */}
          <circle cx="14" cy="19" r="3.5" fill="#E88DA9" />
        </g>

        {/* Girl sitting in pink ruffled dress looking at the floating islands */}
        <g transform="translate(96, 86)">
          {/* Flowing pink gown */}
          <path
            d="M36 74 C12 95 -8 122 8 138 C38 148 92 146 122 134 C134 122 108 102 74 74 Z"
            fill="url(#pinkDress)"
          />
          <path
            d="M22 108 Q58 134 106 124"
            stroke="#FFF0F3"
            strokeWidth="2"
            fill="none"
            opacity="0.7"
          />
          {/* Bodice & waist bow */}
          <path d="M36 48 L66 48 L72 78 L30 78 Z" fill="#F3AFC5" />
          <path d="M32 74 Q51 82 70 74" stroke="#D47496" strokeWidth="5" fill="none" />
          <circle cx="54" cy="76" r="5" fill="#E17C9F" />
          {/* Head & soft cheek */}
          <circle cx="52" cy="28" r="18" fill="#F6D5C4" />
          {/* Wavy long brown hair */}
          <path
            d="M35 22 C30 8 68 6 70 28 C76 48 80 76 68 102 C56 108 42 106 32 96 C22 72 28 42 35 22 Z"
            fill="url(#hairBrown)"
          />
          <path
            d="M42 34 C38 56 44 82 36 102"
            stroke="#734A3B"
            strokeWidth="3"
            fill="none"
            opacity="0.55"
          />
          {/* Pink satin hair bow */}
          <path d="M48 24 C36 14 34 30 46 29 Z" fill="#F29DB9" />
          <path d="M52 24 C64 14 66 30 54 29 Z" fill="#F29DB9" />
          <circle cx="50" cy="27" r="3.5" fill="#DF7C9E" />
        </g>

        {/* Lush foreground pink roses & sage foliage */}
        <g>
          <ellipse cx="42" cy="236" rx="48" ry="26" fill="#768B66" />
          <ellipse cx="14" cy="196" rx="28" ry="22" fill="#859B73" />
          <ellipse cx="105" cy="246" rx="46" ry="22" fill="#6F8560" />
          <ellipse cx="272" cy="242" rx="44" ry="20" fill="#7D936B" />

          {[
            { cx: 18, cy: 188, r: 14, c: "#F49EB9" },
            { cx: 46, cy: 204, r: 16, c: "#E583A4" },
            { cx: 24, cy: 224, r: 17, c: "#F9BBD0" },
            { cx: 64, cy: 232, r: 15, c: "#E88AA9" },
            { cx: 96, cy: 238, r: 14, c: "#FAD2E0" },
            { cx: 262, cy: 234, r: 14, c: "#F49EB9" },
            { cx: 292, cy: 242, r: 13, c: "#FAD2E0" },
            { cx: 170, cy: 176, r: 9, c: "#F6B0C6" },
            { cx: 290, cy: 196, r: 9, c: "#FAD2E0" },
          ].map((flower, i) => (
            <g key={i}>
              <circle cx={flower.cx} cy={flower.cy} r={flower.r} fill={flower.c} />
              <circle
                cx={flower.cx - 2}
                cy={flower.cy - 2}
                r={flower.r * 0.5}
                fill="#FFF0F3"
                opacity="0.45"
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export function IslandMedallionArt({ id }: { id: IslandId }) {
  if (id === "flower-garden") {
    return (
      <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <path d="M16 26 L32 26 L29 42 L19 42 Z" fill="#F2C6D4" stroke="#B67A8E" strokeWidth="1.5" />
        <path d="M18 30 Q24 34 30 30" stroke="#D97D9B" strokeWidth="2.5" fill="none" />
        <circle cx="17" cy="19" r="6" fill="#F49AB8" />
        <circle cx="25" cy="14" r="6.5" fill="#F7C77E" />
        <circle cx="31" cy="20" r="5.5" fill="#E884A4" />
        <circle cx="24" cy="21" r="5" fill="#FAD2E0" />
        <circle cx="25" cy="14" r="2.2" fill="#8C593B" />
      </svg>
    );
  }
  if (id === "jewellery-studio") {
    return (
      <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="18" fill="#3D2B27" />
        <path d="M15 24 L33 24 L37 40 L11 40 Z" fill="#5A423C" />
        <path
          d="M16 18 Q24 31 32 18"
          stroke="#F6D07C"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="24" cy="26" r="3" fill="#FFE69A" />
        <circle cx="19" cy="23" r="1.8" fill="#FAD2E0" />
        <circle cx="29" cy="23" r="1.8" fill="#FAD2E0" />
      </svg>
    );
  }
  if (id === "gift-village") {
    return (
      <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <rect x="11" y="19" width="26" height="20" rx="3" fill="#FAD2E0" stroke="#C96D8C" strokeWidth="1.5" />
        <rect x="9" y="15" width="30" height="6" rx="2" fill="#F5B4CA" stroke="#C96D8C" strokeWidth="1.5" />
        <rect x="22" y="15" width="4" height="24" fill="#D95F84" />
        <path d="M24 15 C17 7 12 14 22 15 Z" fill="#E36E93" />
        <path d="M24 15 C31 7 36 14 26 15 Z" fill="#E36E93" />
      </svg>
    );
  }
  if (id === "art-craft-studio") {
    return (
      <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
        <path
          d="M24 8 C13 8 7 16 8 26 C9 34 16 39 24 39 C29 39 31 35 29 32 C27 29 31 27 35 27 C40 27 42 22 40 16 C37 10 31 8 24 8 Z"
          fill="#E8C69F"
          stroke="#9E734F"
          strokeWidth="1.6"
        />
        <circle cx="17" cy="18" r="3" fill="#E87A9E" />
        <circle cx="25" cy="14" r="3" fill="#F4C768" />
        <circle cx="33" cy="19" r="2.8" fill="#92B8D9" />
        <circle cx="16" cy="28" r="2.8" fill="#A6AD91" />
        <circle cx="24" cy="31" r="2.2" fill="#FFF0F3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
      <rect x="16" y="18" width="16" height="22" rx="3" fill="#FFF2E2" stroke="#D4B59E" strokeWidth="1.4" />
      <ellipse cx="24" cy="18" rx="8" ry="2.5" fill="#FBE3C6" />
      <path d="M24 8 C28 13 27 17 24 17 C21 17 20 13 24 8 Z" fill="#FFB94E" />
      <path d="M24 11 C26 14 25.5 16.5 24 16.5 C22.5 16.5 22 14 24 11 Z" fill="#FFF7C4" />
    </svg>
  );
}

export function MiniBagPreviewArt({ kind }: { kind: "bouquet" | "bow" }) {
  if (kind === "bouquet") {
    return (
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        <rect width="64" height="64" rx="12" fill="#FFF2F5" />
        <path d="M22 36 L42 36 L38 56 L26 56 Z" fill="#F4B5C8" />
        <circle cx="22" cy="26" r="8" fill="#E884A6" />
        <circle cx="33" cy="19" r="9" fill="#F6C873" />
        <circle cx="42" cy="27" r="8" fill="#C9A8E2" />
        <circle cx="32" cy="29" r="7.5" fill="#FAD2E0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <rect width="64" height="64" rx="12" fill="#FDF0F4" />
      <path d="M32 28 C16 14 8 30 28 34 Z" fill="#E598B2" />
      <path d="M32 28 C48 14 56 30 36 34 Z" fill="#E598B2" />
      <path d="M28 34 L19 52 L27 49 L32 35 Z" fill="#D5829F" />
      <path d="M36 34 L45 52 L37 49 L32 35 Z" fill="#D5829F" />
      <circle cx="32" cy="31" r="6" fill="#F6BFD1" stroke="#FFF" strokeWidth="1.5" />
    </svg>
  );
}

export function FeaturedArtistPortrait() {
  return (
    <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="studioBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCE7EE" />
          <stop offset="100%" stopColor="#EED4C4" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill="url(#studioBg)" />
      <circle cx="62" cy="18" r="14" fill="#FFF3D2" opacity="0.7" />
      {/* Hair & shoulders */}
      <path d="M18 80 C20 56 60 56 62 80 Z" fill="#8C5B4D" />
      <path d="M25 38 C22 14 58 14 55 38 C58 54 54 62 40 62 C26 62 22 54 25 38 Z" fill="#3B241E" />
      {/* Face */}
      <circle cx="40" cy="37" r="13" fill="#D8A183" />
      <circle cx="35.5" cy="36" r="1.4" fill="#3B241E" />
      <circle cx="44.5" cy="36" r="1.4" fill="#3B241E" />
      <path d="M36 42 Q40 46 44 42" stroke="#8C4B42" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* Crochet flowers in hand */}
      <circle cx="52" cy="64" r="6" fill="#F49AB8" />
      <circle cx="44" cy="68" r="5" fill="#FFE08C" />
      <circle cx="58" cy="70" r="5" fill="#E686A6" />
    </svg>
  );
}

export function TestimonialBow() {
  return (
    <svg width="52" height="34" viewBox="0 0 52 34" aria-hidden="true">
      <path d="M26 14 C12 2 4 16 22 20 Z" fill="#E99AB5" />
      <path d="M26 14 C40 2 48 16 30 20 Z" fill="#E99AB5" />
      <path d="M23 18 L15 32 L21 29 L26 19 Z" fill="#D7809E" />
      <path d="M29 18 L37 32 L31 29 L26 19 Z" fill="#D7809E" />
      <circle cx="26" cy="16" r="5" fill="#F6C1D3" stroke="#FFF0F3" strokeWidth="1.4" />
    </svg>
  );
}

export function CollectionCardArt({ id }: { id: CollectionCardSpec["id"] }) {
  if (id === "bestsellers") {
    return (
      <svg viewBox="0 0 320 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="c1Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE7EE" />
            <stop offset="100%" stopColor="#E4C1CB" />
          </linearGradient>
        </defs>
        <rect width="320" height="220" fill="url(#c1Bg)" />
        <ellipse cx="160" cy="210" rx="140" ry="28" fill="#D3AFBA" opacity="0.45" />
        {/* Blush vase with satin ribbon */}
        <path d="M122 128 L198 128 L188 205 L132 205 Z" fill="#F6CBD9" stroke="#DFA4B7" strokeWidth="2" />
        <rect x="125" y="142" width="70" height="10" fill="#E688A8" />
        <circle cx="160" cy="147" r="7" fill="#D6688D" />
        {/* Crochet flowers */}
        {[
          { x: 112, y: 92, c: "#8BB3DE" },
          { x: 162, y: 68, c: "#F49EB9" },
          { x: 208, y: 90, c: "#C7A6DF" },
          { x: 136, y: 108, c: "#F7CA74" },
          { x: 184, y: 108, c: "#F184A8" },
        ].map((fl, idx) => (
          <g key={idx}>
            <line x1={fl.x} y1={fl.y + 16} x2={160} y2={132} stroke="#8DA37B" strokeWidth="4" />
            <circle cx={fl.x - 11} cy={fl.y} r="12" fill={fl.c} />
            <circle cx={fl.x + 11} cy={fl.y} r="12" fill={fl.c} />
            <circle cx={fl.x} cy={fl.y - 11} r="12" fill={fl.c} />
            <circle cx={fl.x} cy={fl.y + 11} r="12" fill={fl.c} />
            <circle cx={fl.x} cy={fl.y} r="8" fill="#FFE69A" />
          </g>
        ))}
      </svg>
    );
  }

  if (id === "new-arrivals") {
    return (
      <svg viewBox="0 0 320 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="c2Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9C7A6A" />
            <stop offset="100%" stopColor="#6D4F44" />
          </linearGradient>
        </defs>
        <rect width="320" height="220" fill="url(#c2Bg)" />
        <path d="M0 165 Q160 150 320 172 L320 220 L0 220 Z" fill="#DEC8BE" />
        {/* Crochet bunny plushie */}
        <ellipse cx="148" cy="148" rx="34" ry="40" fill="#F8D2DF" />
        <ellipse cx="148" cy="148" rx="22" ry="30" fill="#FFF2F6" />
        <circle cx="148" cy="96" r="28" fill="#FFF2F6" />
        <ellipse cx="132" cy="52" rx="10" ry="26" transform="rotate(-10 132 52)" fill="#FFF2F6" />
        <ellipse cx="164" cy="52" rx="10" ry="26" transform="rotate(10 164 52)" fill="#FFF2F6" />
        <ellipse cx="132" cy="54" rx="5" ry="18" transform="rotate(-10 132 54)" fill="#F3B5C9" />
        <ellipse cx="164" cy="54" rx="5" ry="18" transform="rotate(10 164 54)" fill="#F3B5C9" />
        <circle cx="138" cy="94" r="3" fill="#49352F" />
        <circle cx="158" cy="94" r="3" fill="#49352F" />
        <ellipse cx="148" cy="100" rx="3.5" ry="2.2" fill="#E885A4" />
        <circle cx="130" cy="102" r="5" fill="#F8BBD0" opacity="0.65" />
        <circle cx="166" cy="102" r="5" fill="#F8BBD0" opacity="0.65" />
        {/* Mini framed embroidery */}
        <rect x="232" y="114" width="44" height="54" rx="6" fill="#FAF7F0" stroke="#C59E7B" strokeWidth="3" />
        <circle cx="254" cy="141" r="10" fill="#F49AB8" opacity="0.65" />
      </svg>
    );
  }

  if (id === "limited-edition") {
    return (
      <svg viewBox="0 0 320 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="c3Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94745E" />
            <stop offset="100%" stopColor="#5C4438" />
          </linearGradient>
        </defs>
        <rect width="320" height="220" fill="url(#c3Bg)" />
        <circle cx="260" cy="68" r="46" fill="#F3C5D4" opacity="0.55" />
        {/* Brass pendant chain & floral embroidery hoop */}
        <path d="M132 0 L150 48 M188 0 L170 48" stroke="#F0CA7A" strokeWidth="2.5" fill="none" />
        <circle cx="160" cy="102" r="52" fill="#FAF0E4" stroke="#E8BE6B" strokeWidth="6" />
        <circle cx="160" cy="102" r="46" fill="#F4E2CC" />
        <path d="M140 128 Q155 104 162 84 M176 125 Q164 108 158 92" stroke="#7A9468" strokeWidth="3" fill="none" />
        <circle cx="164" cy="84" r="9" fill="#FFF" />
        <circle cx="164" cy="84" r="4" fill="#F3B847" />
        <circle cx="146" cy="102" r="8" fill="#E87D9F" />
        <circle cx="176" cy="106" r="7" fill="#FAD2E0" />
        <circle cx="158" cy="116" r="6" fill="#F4B13E" />
      </svg>
    );
  }

  if (id === "personalized-gifts") {
    return (
      <svg viewBox="0 0 320 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="c4Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0F3" />
            <stop offset="100%" stopColor="#EBBCC9" />
          </linearGradient>
        </defs>
        <rect width="320" height="220" fill="url(#c4Bg)" />
        <circle cx="70" cy="150" r="24" fill="#F39DB8" opacity="0.6" />
        <circle cx="258" cy="140" r="26" fill="#FAD2E0" opacity="0.7" />
        {/* Gift box */}
        <rect x="86" y="72" width="148" height="102" rx="10" fill="#FAD2E0" stroke="#DF9BB1" strokeWidth="2" />
        <rect x="78" y="54" width="164" height="26" rx="8" fill="#F4B8CB" stroke="#DF9BB1" strokeWidth="2" />
        <rect x="148" y="54" width="24" height="120" fill="#E589A8" />
        {/* Ribbon bow */}
        <path d="M160 54 C122 18 106 54 148 58 Z" fill="#F39BB7" />
        <path d="M160 54 C198 18 214 54 172 58 Z" fill="#F39BB7" />
        <circle cx="160" cy="54" r="10" fill="#DE7699" />
        {/* Kraft "For You" gift tag */}
        <g transform="translate(114, 102) rotate(-8)">
          <rect width="58" height="44" rx="5" fill="#FAF4EC" stroke="#D2B8A8" strokeWidth="1.5" />
          <text
            x="29"
            y="20"
            textAnchor="middle"
            fontFamily="var(--font-editorial), serif"
            fontSize="13"
            fontWeight="700"
            fill="#49352F"
          >
            For
          </text>
          <text
            x="29"
            y="35"
            textAnchor="middle"
            fontFamily="var(--font-editorial), serif"
            fontSize="13"
            fontWeight="700"
            fill="#49352F"
          >
            You ♡
          </text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 220" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="c5Bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EADFD9" />
          <stop offset="100%" stopColor="#B89B8D" />
        </linearGradient>
      </defs>
      <rect width="320" height="220" fill="url(#c5Bg)" />
      {/* Sunlit window backdrop & studio table */}
      <rect x="0" y="152" width="320" height="68" fill="#C9A892" />
      {/* Glass jar of paintbrushes */}
      <rect x="48" y="88" width="52" height="72" rx="10" fill="#E7F1EC" opacity="0.72" stroke="#B7C8BF" strokeWidth="2" />
      <line x1="60" y1="96" x2="48" y2="28" stroke="#7A5643" strokeWidth="4" />
      <line x1="74" y1="96" x2="72" y2="20" stroke="#9B6E55" strokeWidth="4.5" />
      <line x1="88" y1="96" x2="96" y2="30" stroke="#6B4A38" strokeWidth="4" />
      {/* Hand-painted floral ceramic mug */}
      <rect x="136" y="72" width="88" height="92" rx="12" fill="#FAF7F0" stroke="#DDD2C8" strokeWidth="2" />
      <path d="M224 92 C246 92 246 138 224 138" stroke="#FAF7F0" strokeWidth="10" fill="none" />
      <circle cx="164" cy="112" r="8" fill="#E87C9C" />
      <circle cx="188" cy="104" r="9" fill="#F29E74" />
      <circle cx="176" cy="130" r="8" fill="#F4C768" />
      <path d="M164 120 L164 148 M188 113 L188 148 M176 138 L176 150" stroke="#7B9669" strokeWidth="3" />
    </svg>
  );
}
