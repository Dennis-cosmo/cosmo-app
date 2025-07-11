/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Las variables de entorno públicas (con prefijo NEXT_PUBLIC_)
  // y las privadas (sin prefijo) son accesibles automáticamente
  // en el servidor. No es necesario duplicarlas aquí.

  // Transpilación de paquetes del monorepo
  transpilePackages: ["@cosmo/shared"],

  // Configuración de salida SOLO para producción real (Railway/Hetzner)
  output:
    process.env.DEPLOYMENT_ENV === "production" ? "standalone" : undefined,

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

  // Configuración experimental para desarrollo
  experimental: {
    // Mejorar hot reload en desarrollo
    ...(process.env.NODE_ENV === "development" && {
      optimizePackageImports: ["@cosmo/shared"],
    }),
  },

  // Configuración específica para desarrollo que previene problemas SSR
  ...(process.env.NODE_ENV === "development" && {
    swcMinify: false,
    poweredByHeader: false,
  }),
};

module.exports = nextConfig;
