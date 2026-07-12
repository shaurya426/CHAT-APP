/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      colors: {
        // "Signal" palette — a violet/teal duotone that carries through both themes
        signal: {
          50: "#F2F1FC",
          100: "#E4E1F9",
          400: "#8A7EF0",
          500: "#6C5CE7",
          600: "#5A48D8",
          700: "#4736B3",
        },
        wave: {
          400: "#26D9C4",
          500: "#00B894",
        },
        ink: {
          950: "#0E0F1A",
          900: "#14151F",
          800: "#1B1D2B",
          700: "#242637",
          600: "#33354A",
        },
        mist: {
          50: "#FAFAFD",
          100: "#F2F1FA",
          200: "#E7E5F5",
          300: "#D6D3EC",
        },
      },
      boxShadow: {
        panel: "0 1px 2px rgba(20, 21, 31, 0.04), 0 8px 24px -8px rgba(20, 21, 31, 0.08)",
        "panel-dark": "0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 24px -8px rgba(0, 0, 0, 0.5)",
      },
      borderRadius: {
        bubble: "18px",
      },
      keyframes: {
        wave: {
          "0%, 100%": { transform: "scaleY(0.4)" },
          "50%": { transform: "scaleY(1)" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        wave1: "wave 0.9s ease-in-out infinite",
        wave2: "wave 0.9s ease-in-out 0.15s infinite",
        wave3: "wave 0.9s ease-in-out 0.3s infinite",
        "fade-in-up": "fade-in-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
