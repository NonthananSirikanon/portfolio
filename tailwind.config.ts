import type { Config } from "tailwindcss";

/**
 * Design tokens taken verbatim from the approved "Collage Portfolio" prototype.
 * Do not redesign — extend only.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#f2f0e9",
        paper2: "#e8e0cf", // placeholder stripe – light
        paper3: "#ded3bd", // placeholder stripe – dark
        ink: "#0f0f10",
        inkbody: "#22201c",
        inkdark: "#1c1a16", // dark placeholder stripe
        inkdark2: "#26241f",
        lime: "#c6ff4a",
        pink: "#ff5da2", // current default accent
        blue: "#3d5afe",
      },
      fontFamily: {
        display: ['"Clash Display"', "sans-serif"],
        sans: ['"General Sans"', "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", '"Instrument Serif"', "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        display: ["clamp(56px,13vw,220px)", { lineHeight: "0.86", letterSpacing: "-0.03em" }],
        h2: ["clamp(34px,6vw,88px)", { lineHeight: "0.95", letterSpacing: "-0.02em" }],
        h3: ["clamp(28px,3.4vw,52px)", { lineHeight: "1", letterSpacing: "-0.02em" }],
        contact: ["clamp(56px,15vw,240px)", { lineHeight: "0.82", letterSpacing: "-0.03em" }],
      },
      boxShadow: {
        hard: "5px 5px 0 #0f0f10",
        "hard-lg": "8px 8px 0 #0f0f10",
        "hard-lime": "8px 8px 0 #c6ff4a",
        "hard-pink": "8px 8px 0 #ff5da2",
        cta: "4px 4px 0 #0f0f10",
        "cta-lg": "6px 6px 0 #0f0f10",
      },
      maxWidth: {
        shell: "1280px",
      },
      keyframes: {
        spin360: { to: { transform: "rotate(360deg)" } },
        bob: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        spin360: "spin360 14s linear infinite",
        bob: "bob 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
