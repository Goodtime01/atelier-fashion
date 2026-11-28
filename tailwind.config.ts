import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        atelier: {
          black: "#0D0D0D",
          charcoal: "#1F1F1F",
          cream: "#FAF6F0",
          sand: "#EFE6D8",
          gold: "#C6A75E",
          goldDark: "#A4843D",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;