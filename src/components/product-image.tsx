"use client";

import Image from "next/image";
import { useState } from "react";

const palettes = [
  { bg: "#FADCE6", ink: "#7B2C4A" },
  { bg: "#FDF0C9", ink: "#6B4E00" },
  { bg: "#DCEBFA", ink: "#1C4F8A" },
  { bg: "#D9F0E3", ink: "#1E6B33" },
  { bg: "#E7E0F7", ink: "#4B2E84" },
  { bg: "#FBE1DC", ink: "#8E3B2A" },
  { bg: "#F4E0EE", ink: "#7B2C5E" },
];

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0;
  }
  return result;
}

function PlaceholderMark({ label, ink }: { label: string; ink: string }) {
  const letter = label.trim().charAt(0).toUpperCase() || "A";
  return (
    <svg
      viewBox="0 0 120 120"
      role="presentation"
      aria-hidden="true"
      style={{ width: "58%", height: "58%" }}
    >
      <circle cx="60" cy="30" r="16" fill={ink} opacity="0.12" />
      <circle cx="88" cy="52" r="16" fill={ink} opacity="0.12" />
      <circle cx="78" cy="84" r="16" fill={ink} opacity="0.12" />
      <circle cx="42" cy="84" r="16" fill={ink} opacity="0.12" />
      <circle cx="32" cy="52" r="16" fill={ink} opacity="0.12" />
      <circle cx="60" cy="60" r="24" fill={ink} opacity="0.18" />
      <text
        x="60"
        y="68"
        textAnchor="middle"
        fontFamily="var(--font-display), serif"
        fontWeight="800"
        fontSize="26"
        fill={ink}
      >
        {letter}
      </text>
    </svg>
  );
}

export function ProductImage({
  src,
  alt,
  label,
  priority,
  sizes = "(max-width: 768px) 50vw, 240px",
  radius = 14,
  style,
}: {
  src?: string | null;
  alt: string;
  label: string;
  priority?: boolean;
  sizes?: string;
  radius?: number;
  style?: React.CSSProperties;
}) {
  const [failed, setFailed] = useState(false);
  const palette = palettes[hash(label) % palettes.length];

  if (!src || failed) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: palette.bg,
          borderRadius: radius,
          ...style,
        }}
        aria-label={alt}
        role="img"
      >
        <PlaceholderMark label={label} ink={palette.ink} />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      style={{ objectFit: "cover", borderRadius: radius, ...style }}
    />
  );
}
