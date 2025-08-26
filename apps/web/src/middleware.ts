import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { 
  isPublicRoute, 
  isIntegrationCallback, 
  hasRouteAccess, 
  getRedirectRoute, 
  shouldAvoidRedirectLoop 
} from "./lib/middleware-config";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname, searchParams } = req.nextUrl;

    // Logging para debugging (solo en desarrollo)
    if (process.env.NODE_ENV === "development") {
      console.log(
        `🔍 Middleware: ${req.method} ${pathname} - Token: ${!!token} - Type: ${token?.registrationType || 'none'}`
      );
    }

    // Si no hay token, se manejará en la configuración authorized
    if (!token) {
      return NextResponse.next();
    }

    // Si el usuario está autenticado, verificar redirecciones según tipo
    const userType = token.registrationType as string;
    
    if (!userType) {
      // Redirigir al login si no hay tipo de usuario específico
      if (pathname !== "/auth/login" && pathname !== "/auth/register") {
        return NextResponse.redirect(new URL("/auth/login", req.url));
      }
      return NextResponse.next();
    }

    // Verificar si el usuario tiene acceso a la ruta
    const hasAccess = hasRouteAccess(userType, pathname, searchParams);
    const referer = req.headers.get("referer");

    if (!hasAccess) {
      // Obtener ruta de redirección apropiada
      const redirectRoute = getRedirectRoute(userType);
      
      // Evitar loops de redirección
      if (!shouldAvoidRedirectLoop(referer, redirectRoute)) {
        console.log(`🔀 Redirecting ${userType} from ${pathname} to ${redirectRoute}`);
        return NextResponse.redirect(new URL(redirectRoute, req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Permitir acceso a rutas públicas
        if (isPublicRoute(pathname)) {
          return true;
        }

        // Requerir autenticación para rutas protegidas (páginas)
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes - handled by rewrites, except /api/auth handled by NextAuth)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - assets
     *
     * NOTA: Incluimos /api/auth en el matcher para que NextAuth pueda manejar la autorización,
     * pero excluimos el resto de /api para que los rewrites funcionen correctamente
     */
    "/((?!_next/static|_next/image|favicon.ico|assets|public).*)",
  ],
};
