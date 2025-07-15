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
      if (
        (userType === "bank" || userType === "investment") &&
        (pathname.startsWith("/dashboard") ||
          pathname.startsWith("/expenses") ||
          pathname.startsWith("/reports") ||
          pathname.startsWith("/integrations") ||
          pathname.startsWith("/company-profile"))
      ) {
        return NextResponse.redirect(new URL("/investors", req.url));
      }

      // Redirigir empresas que intenten acceder a la página de investors
      if (userType === "company" && pathname.startsWith("/investors")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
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

        // Permitir acceso a rutas públicas
        if (
          pathname === "/" ||
          pathname.startsWith("/auth/") ||
          pathname.startsWith("/api/auth/") ||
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
