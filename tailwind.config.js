/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#2A1A33", soft: "#43304F" },
        rose: { DEFAULT: "#C2255C", dark: "#A51D4D", soft: "#FCEAF0" },
        marigold: { DEFAULT: "#F4B13E", soft: "#FFF1D6", ink: "#5C3900" },
        page: { DEFAULT: "#FFF6F8", alt: "#FBF7F9" },
        card: "#FFFFFF",
        border: { DEFAULT: "#F1DDE4", strong: "#E3CBD5" },
        muted: { DEFAULT: "#6B5A70", soft: "#8A7A8F" },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-bricolage)", "Georgia", "serif"],
      },
      borderRadius: {
        sm: "12px",
        DEFAULT: "20px",
        lg: "28px",
        pill: "999px",
      },
      boxShadow: {
        card: "0 18px 40px rgba(90, 35, 70, 0.1)",
      },
      maxWidth: {
        site: "1180px",
      },
    },
  },
  plugins: [],
};
