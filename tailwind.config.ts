import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#FBF4E6",
          white: "#FFFDF8",
          cream: "#F6EDDC",
          pink: "#F6E3E7",
          sage: "#E9EEE4",
          butter: "#FBEFD6",
        },
        ink: {
          DEFAULT: "#2B2219",
          soft: "#5B4C3B",
          faint: "#9A8570",
        },
        riso: {
          pink: "#E2668E",
          deep: "#C94F7C",
          red: "#B0574A",
          leaf: "#3E5B46",
          tape: "#E3C46A",
          clay: "#C66A4A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "6px",
        panel: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
