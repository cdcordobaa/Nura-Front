import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        accent: "var(--color-accent)",
        background: "var(--surface-0)",
        foreground: "var(--text-0)",
        muted: "var(--surface-1)",
        border: "var(--border)",
        ring: "var(--ring)",
      },
      borderRadius: {
        lg: "var(--radius-lg)",
      },
      boxShadow: {
        glow: "0 0 0 3px var(--glow-accent)",
      },
    },
  },
  plugins: [],
} satisfies Config;


