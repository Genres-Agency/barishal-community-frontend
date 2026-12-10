import type { Config } from "tailwindcss";
import animatePlugin from "tailwindcss-animate";

/**
 * Signboard system — flat painted fields, no gradients.
 * ink / paper carry the page, bottle green (flag green) is the signboard field,
 * marigold is reserved for times & numerals on brand,
 * lal (red) is reserved for live and urgent states only.
 */
export default {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      xs: "400px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
    },
    extend: {
      container: {
        center: true,
        padding: { DEFAULT: "1rem", sm: "1.25rem", lg: "2rem" },
        screens: { xl: "1200px" },
      },
      fontFamily: {
        sans: ["var(--font-anek)", "Noto Sans Bengali", "Hind Siliguri", "system-ui", "sans-serif"],
        bangla: ["var(--font-anek)", "Noto Sans Bengali", "sans-serif"],
        english: ["var(--font-anek)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Bangla glyphs need more room than Latin: floor at 13px.
        "2xs": ["0.8125rem", { lineHeight: "1.35rem" }],
        xs: ["0.8125rem", { lineHeight: "1.35rem" }],
        sm: ["0.9375rem", { lineHeight: "1.5rem" }],
        base: ["1.0625rem", { lineHeight: "1.75rem" }],
        lg: ["1.1875rem", { lineHeight: "1.75rem" }],
        xl: ["1.375rem", { lineHeight: "1.9rem" }],
        "2xl": ["1.75rem", { lineHeight: "2.2rem" }],
        "3xl": ["2.25rem", { lineHeight: "2.6rem" }],
        "4xl": ["3rem", { lineHeight: "3.3rem" }],
        "5xl": ["3.75rem", { lineHeight: "4rem" }],
      },
      colors: {
        ink: {
          DEFAULT: "#121417",
          soft: "#3B4048",
          mute: "#5C636D",
          faint: "#8A9099",
        },
        paper: {
          DEFAULT: "#FFFFFF",
          wash: "#F3F4F1",
          sunk: "#E9EBE7",
        },
        line: {
          DEFAULT: "#E1E3DF",
          strong: "#C6C9C4",
        },
        brand: {
          50: "#ECF6F2",
          100: "#D3EBE2",
          200: "#A6D5C3",
          DEFAULT: "#0A5C45",
          600: "#0A5C45",
          700: "#084C39",
          800: "#063D2E",
          900: "#042C21",
        },
        marigold: {
          50: "#FFF6D6",
          100: "#FFECAD",
          DEFAULT: "#F5B700",
          800: "#6A4E00",
          900: "#4A3700",
        },
        lal: {
          50: "#FEF0EE",
          100: "#FCDCD8",
          DEFAULT: "#D92D20",
          700: "#B42318",
          800: "#8F1C13",
        },

        /* shadcn token bridge (used by ui/ primitives) */
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 1px)",
        sm: "calc(var(--radius) - 2px)",
        xl: "6px",
        "2xl": "8px",
        "3xl": "10px",
      },
      boxShadow: {
        // one honest depth: popovers & sheets only
        lift: "0 8px 24px -8px rgba(18, 20, 23, 0.18), 0 2px 6px -2px rgba(18, 20, 23, 0.08)",
      },
      transitionDuration: { DEFAULT: "120ms" },
    },
  },
  plugins: [animatePlugin],
} satisfies Config;
