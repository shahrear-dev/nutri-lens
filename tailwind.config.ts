import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F1F8F3",
          100: "#E1F0E6",
          200: "#C3E1CD",
          300: "#93C8A6",
          400: "#55A57A",
          500: "#2E8760",
          600: "#1F6F4D",
          700: "#175A3E",
          800: "#104530",
          900: "#0B3326",
          950: "#071F17",
        },
        lime: {
          200: "#E6F7AE",
          300: "#D6F27A",
          400: "#C5E94F",
          500: "#AAD42F",
        },
        paper: "#F7F9F4",
        ink: { DEFAULT: "#13221B", soft: "#41524A", mute: "#6B7B73" },
        line: "#DCE5D8",
        ochre: { 50: "#FFF6DD", 100: "#FCEBB8", 600: "#9A6700", 700: "#7A5200" },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      keyframes: {
        scanline: {
          "0%": { top: "0%", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
        pop: {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        scanline: "scanline 2.6s ease-in-out 0.5s 1 both",
        pop: "pop 180ms ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
