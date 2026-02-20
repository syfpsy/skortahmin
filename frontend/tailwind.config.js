/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        pitch: {
          900: "#0a0f1a",
          800: "#0f172a",
          700: "#1e2d40",
          600: "#243447",
        },
        grass: {
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
        },
        gold: {
          400: "#facc15",
          500: "#eab308",
        },
        accent: {
          blue: "#3b82f6",
          purple: "#8b5cf6",
        },
      },
      fontFamily: {
        display: ["'Inter'", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "slide-up": "slideUp 0.3s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
      },
      keyframes: {
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
