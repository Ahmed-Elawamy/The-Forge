import type { Config } from "tailwindcss";

/**
 * EngineerOS design tokens.
 *
 * Palette is dark-mode-first: a cool graphite canvas (not pure black),
 * a violet-indigo brand accent, and status colors that map to a single
 * idea each — mint for done, amber for in-progress, slate for locked,
 * rose reserved only for overdue/at-risk states.
 */
const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        canvas: "#0B0C0F",
        surface: {
          DEFAULT: "#131418",
          hover: "#1B1D22",
          raised: "#1A1C21",
        },
        border: {
          DEFAULT: "#24262C",
          subtle: "#1B1D22",
        },
        ink: {
          primary: "#EDEEF0",
          secondary: "#9497A1",
          tertiary: "#5C5F69",
        },
        brand: {
          DEFAULT: "#6E56CF",
          hover: "#7C67D9",
          muted: "#2A2547",
          foreground: "#F4F2FF",
        },
        success: {
          DEFAULT: "#3DD68C",
          muted: "#16332A",
        },
        warning: {
          DEFAULT: "#F5A623",
          muted: "#332711",
        },
        danger: {
          DEFAULT: "#F2555A",
          muted: "#331B1D",
        },
        locked: {
          DEFAULT: "#4A4D57",
          muted: "#1C1D20",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
        xl: "1rem",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.5)",
        glow: "0 0 0 1px rgba(110,86,207,0.4), 0 0 24px -4px rgba(110,86,207,0.35)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
