import type { Config } from "tailwindcss";

export default {
  content: ["./src/app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      paper: "#FDFDFB",
      ink: "#141414",
      panel: "#2A2A2A",
      graphite: "#3A3A3A",
      mist: "#E6E8EA",
      steel: "#C3C7CB",
      slate: "#8B9095",
      orange: "#FF4F00",
      rust: "#A8390B",
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Arial", "Helvetica", "sans-serif"],
      },
      fontSize: {
        display: ["clamp(2.5rem, 4.7vw, 3.75rem)", { lineHeight: "1.01", letterSpacing: "-0.045em" }],
        title: ["clamp(2rem, 3.3vw, 2.625rem)", { lineHeight: "1.06", letterSpacing: "-0.04em" }],
        subtitle: ["clamp(1.625rem, 2.5vw, 2rem)", { lineHeight: "1.12", letterSpacing: "-0.035em" }],
      },
    },
  },
  plugins: [],
} satisfies Config;
