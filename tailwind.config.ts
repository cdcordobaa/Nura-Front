import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        accent: "var(--color-accent)",
        secondary: "var(--color-secondary)",
        background: "var(--surface-0)",
        card: "var(--surface-1)", 
        subtle: "var(--surface-2)",
        foreground: "var(--text-0)",
        muted: "var(--text-1)",
        placeholder: "var(--text-2)",
        border: "var(--border)",
        ring: "var(--ring)",
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        glow: "0 0 0 3px var(--glow-accent)",
      },
    },
  },
  plugins: [],
} satisfies Config;


