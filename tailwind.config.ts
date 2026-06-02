import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brandBlue: "#31579b",
        brandYellow: "#f5ce5a",
        brandOrange: "#dd4826",
        brandCream: "#f1e8de",
        brandGreen: "#4f7d32",
        brandInk: "#3f120f"
      }
    }
  },
  plugins: [forms]
};

export default config;
