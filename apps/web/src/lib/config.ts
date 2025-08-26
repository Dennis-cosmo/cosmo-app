// Configuración centralizada de la aplicación
export const config = {
  // API Configuration
  api: {
    // Para llamadas internas (server-side) usa API_INTERNAL_URL, para externas usa NEXT_PUBLIC_API_URL
    baseURL:
      process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000/api",
    timeout: 10000,
  },

  // NextAuth Configuration
  auth: {
    url: process.env.NEXTAUTH_URL || process.env.FRONTEND_URL || "http://localhost:3000",
    secret: process.env.NEXTAUTH_SECRET,
  },

  // App Configuration
  app: {
    name: "Cosmo Web",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development",
  },
} as const;

// Tipos para la configuración
export type Config = typeof config;
