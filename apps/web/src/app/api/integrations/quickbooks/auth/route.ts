import { NextResponse } from "next/server";
import { generateAuthUrl } from "../../../../../lib/quickbooks/services/auth";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../../lib/auth";

// Marcar como ruta dinámica para evitar pre-renderizado estático
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ruta para iniciar el proceso de autenticación con QuickBooks
 * GET /api/integrations/quickbooks/auth
 */
export async function GET(request: Request) {
  console.log("🚀 Iniciando autenticación con QuickBooks");
  
  try {
    // Verificar que el usuario está autenticado
    const session = await getServerSession(authOptions);

    if (!session) {
      console.error("❌ Auth: Usuario no autenticado");
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    console.log("✅ Auth: Usuario autenticado:", session.user?.email);

    // Genera un estado único para prevenir ataques CSRF
    // En una implementación real, este estado debería guardarse en la base de datos
    // y asociarse con la sesión del usuario
    const state = Math.random().toString(36).substring(2, 15);

    console.log("🔑 Generando URL de autorización con state:", state);

    // Obtener la URL de autorización
    const authUrl = generateAuthUrl(state);

    console.log("🔗 URL de autorización generada:", authUrl);

    // Redirigir al usuario a la página de autorización de QuickBooks
    return NextResponse.redirect(authUrl);
  } catch (error: any) {
    console.error("❌ Error al iniciar autenticación con QuickBooks:", error);

    // Redirigir a una página de error
    const url = new URL("/integrations/quickbooks", request.url);
    url.searchParams.set("error", "auth_failed");
    url.searchParams.set("message", encodeURIComponent(error.message));

    console.log("🚨 Redirigiendo a error:", url.toString());

    return NextResponse.redirect(url.toString());
  }
}
