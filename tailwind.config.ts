import type { Config } from "tailwindcss";

/**
 * Identidade visual do Omni IA. As cores de marca vêm de `config/site.ts`
 * e são injetadas como variáveis CSS no layout — troque lá para reskin total.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./config/**/*.{js,ts}",
  ],
  theme: {
    extend: {
      colors: {
        brand: "rgb(var(--brand-rgb) / <alpha-value>)",
        "brand-2": "rgb(var(--brand-2-rgb) / <alpha-value>)",
        ink: {
          50: "#f7f7f8",
          100: "#ececee",
          200: "#d8d9dd",
          300: "#b4b6be",
          400: "#8a8d99",
          500: "#6b6e7b",
          600: "#555763",
          700: "#454751",
          800: "#2b2c33",
          900: "#16171c",
          950: "#0b0c0f",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        blink: "blink 1s step-end infinite",
      },
    },
  },
  plugins: [],
};

export default config;
