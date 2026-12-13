import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: "#101B35",
        electric: "#3867F5",
        ice: "#EAF0FF",
        charcoal: "#101827",
        teal: "#16A68A",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Arial", "sans-serif"],
        display: ["var(--font-playfair)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 18px 55px rgba(16, 27, 53, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
