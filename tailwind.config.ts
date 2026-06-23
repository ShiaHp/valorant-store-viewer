import type { Config } from "tailwindcss";

// VALORANT-inspired palette. Dark, high-contrast, with the signature red.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        val: {
          red: "#ff4655",
          dark: "#0f1923",
          panel: "#1c252e",
          ink: "#ece8e1",
          mute: "#768079",
          gold: "#e9c46a",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
