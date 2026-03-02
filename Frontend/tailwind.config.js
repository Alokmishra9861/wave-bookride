/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Outfit", "ui-sans-serif", "sans-serif"],
        body: ["Outfit", "ui-sans-serif", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          900: "#1e3a8a",
        },
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-right": {
          "0%": { opacity: "0", transform: "translateX(-16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.5", transform: "scale(0.85)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease both",
        "fade-up-1": "fade-up 0.5s ease 0.05s both",
        "fade-up-2": "fade-up 0.5s ease 0.1s both",
        "fade-up-3": "fade-up 0.5s ease 0.15s both",
        "fade-up-4": "fade-up 0.5s ease 0.2s both",
        "fade-up-5": "fade-up 0.5s ease 0.25s both",
        "fade-in": "fade-in 0.4s ease both",
        "slide-right": "slide-right 0.4s ease both",
        float: "float 4s ease-in-out infinite",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.08)",
        input: "0 1px 2px rgba(0,0,0,0.04)",
        btn: "0 4px 14px rgba(37,99,235,0.35)",
        "btn-hover": "0 6px 20px rgba(37,99,235,0.45)",
      },
    },
  },
  plugins: [],
};
