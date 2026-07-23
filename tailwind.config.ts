import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#16211C", // deep pine-charcoal — hero / dark surfaces
        paper: "#FBF6EC", // warm ticket paper — cards / light surfaces
        chili: "#FF6B35", // primary accent — CTAs, active states
        turmeric: "#F2B807", // secondary accent — highlights, ratings
        basil: "#3F6E4E", // success / "open now"
        clay: "#8A7F72", // muted text on paper
        smoke: "#EDE6D8", // subtle dividers / hover surfaces on paper
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        radarPing: {
          "0%": { transform: "scale(0.4)", opacity: "0.8" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        radarPing: "radarPing 2.2s cubic-bezier(0.2,0.6,0.4,1) infinite",
        riseIn: "riseIn 0.5s ease-out both",
      },
      backgroundImage: {
        grain: "radial-gradient(circle at 1px 1px, rgba(251,246,236,0.08) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};
export default config;
