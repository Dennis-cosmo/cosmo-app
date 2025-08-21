/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/onborda/dist/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // 🟢 VERDE PRINCIPAL - Color brand principal #a5ce3a
        "primary-green": "#a5ce3a",
        "primary-green-hover": "#94ba32",
        "primary-green-dark": "#7a9226",
        "primary-green-light": "#c5e066",
        "primary-green-glow": "#a5ce3a40",

        // ⚫ ESCALA DE GRISES - Base negra futurista
        black: "#000000",
        "gray-950": "#0a0a0a",
        "gray-900": "#171717",
        "gray-800": "#262626",
        "gray-700": "#404040",
        "gray-600": "#525252",
        "gray-500": "#737373",
        "gray-400": "#a3a3a3",
        "gray-300": "#d4d4d4",
        white: "#ffffff",

        // 🔵 AZULES DE ACENTO - Tech/Datos
        "accent-blue": "#3b82f6",
        "accent-blue-dark": "#1d4ed8",
        "accent-blue-light": "#93c5fd",
        "accent-blue-glow": "#3b82f640",

        // 🟡 AMARILLOS DE ADVERTENCIA
        "warning-yellow": "#fbbf24",
        "warning-yellow-dark": "#d97706",
        "warning-yellow-light": "#fef3c7",

        // 🔴 ROJOS DE ERROR
        "error-red": "#ef4444",
        "error-red-dark": "#dc2626",
        "error-red-light": "#fecaca",

        // 🎯 TRANSPARENCIAS Y EFECTOS
        "overlay-dark": "#00000080",
        "overlay-light": "#00000040",
        "glass-effect": "#ffffff08",
        "border-subtle": "#ffffff10",
        "border-strong": "#ffffff20",

        // 🔄 COMPATIBILIDAD CON CÓDIGO EXISTENTE
        "eco-green": "#a5ce3a", // Alias para compatibilidad
        "lime-accent": "#94ba32", // Alias actualizado
        "brand-tertiary": "#171717", // Cambiado a gris oscuro en lugar de verde azulado

        // Escalas mejoradas para mejor integración
        primary: {
          DEFAULT: "#a5ce3a",
          50: "#f4f7e8",
          100: "#e8f0d1",
          200: "#d1e1a3",
          300: "#bad274",
          400: "#a5ce3a",
          500: "#94ba32",
          600: "#7a9226",
          700: "#57741c",
          800: "#3d5613",
          900: "#233809",
        },

        // Grises actualizados para la nueva paleta
        neutral: {
          DEFAULT: "#525252",
          50: "#ffffff",
          100: "#d4d4d4",
          200: "#a3a3a3",
          300: "#737373",
          400: "#525252",
          500: "#404040",
          600: "#262626",
          700: "#171717",
          800: "#0a0a0a",
          900: "#000000",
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
