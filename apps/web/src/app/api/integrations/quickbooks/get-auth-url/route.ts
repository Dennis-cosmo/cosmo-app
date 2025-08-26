import { NextRequest, NextResponse } from "next/server";
import { generateAuthUrl } from "../../../../../lib/quickbooks/services/auth";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";

// Marcar como ruta dinámica para evitar pre-renderizado estático
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ruta para obtener la URL de autorización de QuickBooks
 * GET /api/integrations/quickbooks/get-auth-url
 */
export async function GET(request: NextRequest) {
  console.log("🚀 Obteniendo URL de autorización de QuickBooks");
  
  try {
    // Verificar que el usuario está autenticado
    const session = await getServerSession(authOptions);

    if (!session) {
      console.error("❌ Auth URL: Usuario no autenticado");
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    console.log("✅ Auth URL: Usuario autenticado:", session.user?.email);

    // Generar un estado único para prevenir ataques CSRF
    const state = Math.random().toString(36).substring(2, 15);

    console.log("🔑 Generando URL de autorización con state:", state);

    // Obtener la URL de autorización
    const authUrl = generateAuthUrl(state);

    console.log("🔗 URL de autorización generada:", authUrl);

    // Devolver la URL como JSON
    return NextResponse.json({ 
      authUrl,
      state 
    });
  } catch (error: any) {
    console.error("❌ Error al generar URL de autorización:", error);

    return NextResponse.json({
      error: "Error al generar URL de autorización",
      message: error.message
    }, { status: 500 });
  }
}