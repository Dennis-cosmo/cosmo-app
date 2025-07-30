import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Si el usuario está autenticado, verificar redirecciones según tipo
    if (token?.registrationType) {
      const userType = token.registrationType as string;

      // Redirigir usuarios de banco/inversión que intenten acceder al dashboard de empresas
      // EXCEPCIÓN: Permitir acceso temporal a company-profile para debugging
      // EXCEPCIÓN: Permitir acceso a integraciones si vienen de un callback OAuth
      const isOAuthCallback = req.nextUrl.searchParams.has("status") || 
                              req.nextUrl.searchParams.has("code") ||
                              req.nextUrl.searchParams.has("connected") ||
                              req.nextUrl.searchParams.has("company");
      
      // EXCEPCIÓN: Permitir siempre acceso a páginas de integración con parámetros OAuth
      const isIntegrationCallback = pathname.startsWith("/integrations/") && isOAuthCallback;
      
      if (
        (userType === "bank" || userType === "investment") &&
        !isIntegrationCallback && // ✅ PERMITIR CALLBACKS OAUTH SIEMPRE
        (pathname.startsWith("/dashboard") ||
          pathname.startsWith("/expenses") ||
          pathname.startsWith("/reports") ||
          pathname.startsWith("/integrations"))
      ) {
        // Solo redirigir si no viene de una redirección reciente para evitar loops
        const referer = req.headers.get("referer");
        if (!referer || !referer.includes("/investors")) {
          return NextResponse.redirect(new URL("/investors", req.url));
        }
      }

      // Manejo especial para company-profile: permitir acceso pero con warning
      if (
        (userType === "bank" || userType === "investment") &&
        pathname.startsWith("/company-profile")
      ) {
        // Por ahora permitir acceso para debugging - se puede quitar después
        console.warn(`Usuario tipo ${userType} accediendo a company-profile`);
        return NextResponse.next();
      }

      // Redirigir empresas que intenten acceder a la página de investors
      if (userType === "company" && pathname.startsWith("/investors")) {
        // Solo redirigir si no viene de una redirección reciente para evitar loops
        const referer = req.headers.get("referer");
        if (!referer || !referer.includes("/dashboard")) {
          return NextResponse.redirect(new URL("/dashboard", req.url));
        }
      }

      // Redirección automática al login si se accede a rutas protegidas sin tipo específico
      if (
        !userType &&
        pathname !== "/auth/login" &&
        pathname !== "/auth/register"
      ) {
        return NextResponse.redirect(new URL("/auth/login", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Permitir acceso a rutas públicas y callbacks OAuth
        if (
          pathname === "/" ||
          pathname.startsWith("/auth/") ||
          pathname.startsWith("/api/auth/") ||
          pathname.startsWith("/api/integrations/") || // Permitir callbacks OAuth
          pathname.startsWith("/_next/") ||
          pathname.startsWith("/static/") ||
          pathname.startsWith("/assets/") ||
          pathname === "/favicon.ico" ||
          pathname === "/robots.txt" ||
          pathname.startsWith("/terms") ||
          pathname.startsWith("/privacy")
        ) {
          return true;
        }

        // Requerir autenticación para rutas protegidas
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|assets|public).*)",
  ],
};
