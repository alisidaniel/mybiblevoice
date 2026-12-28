/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        paper: { DEFAULT: "#F8F7F4", 2: "#EFEDE8" },
        ink: { DEFAULT: "#111111", 2: "#2E2E2E", 3: "#6B6B6B", 4: "#9C9C9C" },
        line: { DEFAULT: "#D9D6D0", 2: "#C4C0B8" },
        gold: { DEFAULT: "#E5B94F", soft: "#F4E4B8", ink: "#7A5E18" },
        sage: { DEFAULT: "#2F9E6B", soft: "#D7F0E3" },
      },
      boxShadow: {
        gold: "0 6px 18px rgba(229,185,79,0.25)",
        "gold-lg": "0 0 16px rgba(229,185,79,0.35)",
      },
    },
  },
  plugins: [],
};