// Font configuration with fallback for network issues
import { Inter } from "next/font/google";

// Configure Inter with proper fallbacks and timeout handling
export const instrumentSans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-instrument-sans",
  fallback: [
    "ui-sans-serif",
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "sans-serif",
  ],
  preload: false, // Disable preloading to avoid build-time network requests
});
