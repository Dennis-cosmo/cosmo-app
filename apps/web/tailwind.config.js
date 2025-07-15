/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Colores principales
        cosmo: {
          300: "#1A1A1A",
          400: "#2A2A2A",
          500: "#0A0A0A",
          800: "#1A1A1A",
        },
        // Nueva paleta de colores corporativa
        "eco-green": "#a5ce3a", // Verde primario
        "lime-accent": "#65bc46", // Verde secundario
        "brand-tertiary": "#063d3e", // Verde oscuro/azulado
        "pure-white": "#FFFFFF",

        // Escala de negro para fondos y elementos oscuros
        cosmo: {
          DEFAULT: "#000000", // Negro base
          50: "#1A1A1A",
          100: "#141414",
          200: "#0F0F0F",
          300: "#0A0A0A",
          400: "#050505",
          500: "#000000", // Base - Negro puro
          600: "#000000",
          700: "#000000",
          800: "#000000",
          900: "#000000",
        },

        // Escala de grises para textos y elementos neutros
        neutral: {
          DEFAULT: "#2D2D2D", // Charcoal
          50: "#F5F5F5",
          100: "#E1E1E1", // Soft Grey
          200: "#C8C8C8",
          300: "#A8A8A8", // Grey Stone
          400: "#888888",
          500: "#6F6F6F",
          600: "#525252",
          700: "#393939",
          800: "#2D2D2D", // Charcoal
          900: "#171717",
        },

        // Escala de verde primario corporativo
        primary: {
          DEFAULT: "#a5ce3a", // Verde primario
          50: "#f4f7e8",
          100: "#e8f0d1",
          200: "#d1e1a3",
          300: "#bad274",
          400: "#a5ce3a", // Base - Verde primario
          500: "#8bb02e",
          600: "#719225",
          700: "#57741c",
          800: "#3d5613",
          900: "#233809",
        },

        // Escala de verde secundario corporativo
        secondary: {
          DEFAULT: "#65bc46", // Verde secundario
          50: "#eef6ea",
          100: "#ddecd4",
          200: "#bbd9a9",
          300: "#99c67e",
          400: "#77b353",
          500: "#65bc46", // Base - Verde secundario
          600: "#519537",
          700: "#3d6e29",
          800: "#29471a",
          900: "#15200c",
        },

        // Escala de verde terciario corporativo
        tertiary: {
          DEFAULT: "#063d3e", // Verde oscuro/azulado
          50: "#e6f0f0",
          100: "#cce0e1",
          200: "#99c1c3",
          300: "#66a2a5",
          400: "#338387",
          500: "#063d3e", // Base - Verde terciario
          600: "#053132",
          700: "#042526",
          800: "#03191a",
          900: "#020d0e",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-instrument-sans)",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 2px 10px rgba(168, 168, 168, 0.1)", // Sombra ligera con Grey Stone a 10% de opacidad
      },
      keyframes: {
        "gradient-x": {
          "0%, 100%": {
            "background-size": "200% 200%",
            "background-position": "left center",
          },
          "50%": {
            "background-size": "200% 200%",
            "background-position": "right center",
          },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": {
            opacity: "0",
            transform: "translateY(100px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        pulse: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.5 },
        },
        bounce: {
          "0%, 100%": {
            transform: "translateY(0)",
            animationTimingFunction: "cubic-bezier(0.8, 0, 1, 1)",
          },
          "50%": {
            transform: "translateY(-25%)",
            animationTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
          },
        },
      },
      animation: {
        "gradient-x": "gradient-x 15s ease infinite",
        fadeIn: "fadeIn 0.5s ease-in forwards",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        bounce: "bounce 1s infinite",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "slide-up-delay-1": "slideUp 0.5s ease-out 0.1s forwards",
        "slide-up-delay-2": "slideUp 0.5s ease-out 0.2s forwards",
        "slide-up-delay-3": "slideUp 0.5s ease-out 0.3s forwards",
        "slide-up-delay-4": "slideUp 0.5s ease-out 0.4s forwards",
        "slide-up-delay-5": "slideUp 0.5s ease-out 0.5s forwards",
      },
      variables: {
        "--emerald-300": "#6ee7b7",
        "--emerald-400": "#34d399",
        "--emerald-500": "#10b981",
        "--emerald-600": "#059669",
        "--emerald-700": "#047857",
        "--emerald-800": "#065f46",
        "--emerald-900": "#064e3b",
      },
    },
  },
  plugins: [],
};
