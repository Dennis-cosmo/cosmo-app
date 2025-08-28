/** @type {import('next').NextConfig} */

const path = require("path");

// Determinar qué archivo .env usar según el entorno
// Solo usar el archivo de producción si estamos en un deployment real (Hetzner)
const envFile =
  process.env.DEPLOYMENT_ENV === "production" ||
  process.env.NODE_ENV === "production"
    ? "../../.env.hetzner.production"
    : "../../.env";

const envPath = path.join(__dirname, envFile);

// Cargar el archivo .env correspondiente
require("dotenv").config({ path: envPath });

console.log(`🔧 Cargando variables de entorno desde: ${envFile}`);

const nextConfig = {
  reactStrictMode: true,

  // Asegurar que las rutas dinámicas funcionen correctamente en producción
  generateEtags: false,

  // Internacionalización
  i18n: {
    locales: ["es", "en", "de"],
    defaultLocale: "en",
    localeDetection: false,
  },

  // Las variables de entorno públicas (con prefijo NEXT_PUBLIC_)
  // y las privadas (sin prefijo) son accesibles automáticamente
  // en el servidor. No es necesario duplicarlas aquí.

  // Transpilación de paquetes del monorepo
  transpilePackages: ["@cosmo/shared"],

  // Configuración de salida SOLO para producción real (Railway/Hetzner)
  output:
    process.env.DEPLOYMENT_ENV === "production" ||
    process.env.NODE_ENV === "production"
      ? "standalone"
      : undefined,

  /**
   * TODO: Eliminar esta opción cuando se resuelva el problema de tipos
   */
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },

  // Configuración de rewrite para redirigir peticiones /api a la API real
  async rewrites() {
    // En el servidor (donde se ejecutan los rewrites), usar la URL correcta según el entorno
    // En Docker: SERVER_API_URL, en local: NEXT_PUBLIC_API_URL
    const apiUrl =
      process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL;

    console.log("URL de la API configurada para rewrites:", apiUrl);
    console.log("SERVER_API_URL:", process.env.SERVER_API_URL);
    console.log("NEXT_PUBLIC_API_URL:", process.env.NEXT_PUBLIC_API_URL);

    if (!apiUrl) {
      console.error(
        "Error: No se encontró URL de la API. Los rewrites no funcionarán."
      );
      return [];
    }

    return [
      // Excluimos las rutas de NextAuth de la redirección
      {
        source: "/api/auth/:path*",
        destination: "/api/auth/:path*",
      },
      // Excluimos las rutas de admin de la redirección (manejadas por Next.js)
      {
        source: "/api/admin/:path*",
        destination: "/api/admin/:path*",
      },
      // Excluimos las rutas de analysis-requests de la redirección (manejadas por Next.js)
      {
        source: "/api/analysis-requests/:path*",
        destination: "/api/analysis-requests/:path*",
      },
      // Excluimos las rutas de integrations de la redirección (manejadas por Next.js)
      {
        source: "/api/integrations/:path*",
        destination: "/api/integrations/:path*",
      },
      // Excluimos las rutas de users de la redirección (manejadas por Next.js)
      {
        source: "/api/users/:path*",
        destination: "/api/users/:path*",
      },
      // Excluimos las rutas de taxonomy de la redirección (manejadas por Next.js)
      {
        source: "/api/taxonomy/:path*",
        destination: "/api/taxonomy/:path*",
      },
      // Excluimos las rutas de sustainability de la redirección (manejadas por Next.js)
      {
        source: "/api/sustainability/:path*",
        destination: "/api/sustainability/:path*",
      },
      // Excluimos las rutas de activity de la redirección (manejadas por Next.js)
      {
        source: "/api/activity/:path*",
        destination: "/api/activity/:path*",
      },
      // Excluimos las rutas de ghg de la redirección (manejadas por Next.js)
      {
        source: "/api/ghg/:path*",
        destination: "/api/ghg/:path*",
      },
      // Redirigimos el resto de las peticiones /api a la API real
      {
        source: "/api/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },

  // Configuración de headers para permitir CORS
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization",
          },
        ],
      },
    ];
  },

  // Configuración de imágenes
  images: {
    domains: ["localhost", "simplycosmo.com"],
    unoptimized: process.env.NODE_ENV === "development",
  },

  // Configuración para corregir problemas de ruteo en producción
  trailingSlash: false,

  // Configuración de fuentes para evitar timeouts durante build
  optimizeFonts: true, // Enable font optimization for proper font-manifest.json generation

  // Configuración de optimización mejorada
  swcMinify: true, // Usar SWC minifier (más rápido y estable)
  poweredByHeader: false,

  // Configuración para manejar rutas dinámicas en producción
  async redirects() {
    return [];
  },

  // Configuración para evitar errores de SSR en Docker
  experimental: {
    // Mejorar hot reload en desarrollo
    ...(process.env.NODE_ENV === "development" &&
      !process.env.DOCKER_BUILD && {
        optimizePackageImports: ["@cosmo/shared"],
      }),
  },

  // Configuración de webpack optimizada
  webpack: (config, { dev, isServer }) => {
    // Solo deshabilitar minificación en desarrollo si hay problemas
    if (dev && !isServer) {
      config.optimization.minimize = false;
    }

    // Configuración mejorada para manejar módulos
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };

    return config;
  },
};

module.exports = nextConfig;
