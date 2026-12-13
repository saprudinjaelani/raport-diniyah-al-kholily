import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#155D3B",
          light: "#219653",
          soft: "#E9F4EC",
        },
        surface: "#F3F5F4",
        mutedtext: "#526259",
      },
    },
  },
  plugins: [],
};
export default config;
