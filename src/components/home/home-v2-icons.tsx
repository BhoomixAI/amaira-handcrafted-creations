import type { OccasionIcon } from "@/config/home";

type IconName =
  | OccasionIcon
  | "search"
  | "bag"
  | "menu"
  | "close"
  | "instagram"
  | "pinterest"
  | "whatsapp"
  | "arrow";

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  "aria-hidden": true as const,
});

export function HomeIcon({ name, size = 20 }: { name: IconName; size?: number }) {
  if (name === "flower") {
    return (
      <svg {...base(size)} fill="none">
        <circle cx="12" cy="6" r="3.2" fill="currentColor" opacity=".7" />
        <circle cx="17.4" cy="10" r="3.2" fill="currentColor" opacity=".7" />
        <circle cx="15.4" cy="16.4" r="3.2" fill="currentColor" opacity=".7" />
        <circle cx="8.6" cy="16.4" r="3.2" fill="currentColor" opacity=".7" />
        <circle cx="6.6" cy="10" r="3.2" fill="currentColor" opacity=".7" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  if (name === "cake") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 20h14a1 1 0 0 0 1-1v-5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v5a1 1 0 0 0 1 1Z" />
        <path d="M12 8v4M8 8v4M16 8v4M12 3c1.5 1.5 1.5 3 0 4-1.5-1-1.5-2.5 0-4Z" />
      </svg>
    );
  }

  if (name === "heart") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
        <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.8 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.4 0 5.6 3.3 4.4 6.7-1.7 4.7-9.2 9.3-9.2 9.3Z" />
      </svg>
    );
  }

  if (name === "sparkle") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
      </svg>
    );
  }

  if (name === "gift") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13" />
        <path d="M12 7c-2-4-6-4-6-1.5S10 7 12 7ZM12 7c2-4 6-4 6-1.5S14 7 12 7Z" />
      </svg>
    );
  }

  if (name === "smile") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 14.5a4.2 4.2 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
      </svg>
    );
  }

  if (name === "pen") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m15.2 5.2 3.6 3.6M5 19l3.8-1 9.9-9.9a2.5 2.5 0 0 0-3.6-3.6L5.2 14.4 5 19Z" />
      </svg>
    );
  }

  if (name === "rupee" || name === "rupees") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" opacity=".35" />
        <text x="12" y="16" textAnchor="middle" fontSize={name === "rupee" ? 11 : 9} fontWeight="700" fill="currentColor" stroke="none">
          {name === "rupee" ? "₹" : "₹₹"}
        </text>
      </svg>
    );
  }

  if (name === "search") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <circle cx="11" cy="11" r="7.5" />
        <path d="M20.5 20.5l-4.2-4.2" />
      </svg>
    );
  }

  if (name === "bag") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5.5 8h13l-1.2 12.5H6.7L5.5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
    );
  }

  if (name === "menu") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    );
  }

  if (name === "close") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    );
  }

  if (name === "instagram") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === "pinterest") {
    return (
      <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M10 19l2-7m0 0a3 3 0 1 0-2.5-4.5" />
      </svg>
    );
  }

  if (name === "whatsapp") {
    return (
      <svg {...base(size)} fill="currentColor">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.25-4.81-4.18-4.96-4.38-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2.01.89 2.15.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.15.27.1 1.69.8 1.98.94.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
      </svg>
    );
  }

  return (
    <svg {...base(size)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
