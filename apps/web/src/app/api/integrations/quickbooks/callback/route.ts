import { NextResponse } from "next/server";
import {
  exchangeCodeForTokens,
  tokenService,
} from "../../../../../lib/quickbooks/services/auth";
import { QuickBooksTokens } from "../../../../../lib/quickbooks/types";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../../lib/auth";

// Función para guardar tokens en la base de datos
async function saveQuickBooksTokens(userId: string, tokens: QuickBooksTokens, companyId: string) {
  // Usar SERVER_API_URL para comunicación server-to-server en Docker
  const apiUrl = process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  
  try {
    const response = await fetch(`${apiUrl}/users/${userId}/quickbooks-tokens`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        companyId: companyId,
        expiresIn: tokens.expiresIn,
        tokenType: tokens.tokenType,
      }),
    });

    if (!response.ok) {
      throw new Error(`Error al guardar tokens: ${response.statusText}`);
    }

    console.log("✅ Tokens guardados en base de datos");
  } catch (error) {
    console.error("❌ Error guardando tokens:", error);
    throw error;
  }
}

// Marcar como ruta dinámica para evitar pre-renderizado estático
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ruta para manejar el callback de autenticación de QuickBooks
 * GET /api/integrations/quickbooks/callback
 */
export async function GET(request: Request) {
  console.log("🔄 QuickBooks callback iniciado");
  
  try {
    // Verificar que el usuario está autenticado
    const session = await getServerSession(authOptions);

    if (!session) {
      console.error("❌ Callback: Usuario no autenticado");
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    console.log("✅ Callback: Usuario autenticado:", session.user?.email);

    // Obtener el código de autorización y el companyId (realmId) de los parámetros
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const realmId = searchParams.get("realmId");
    const state = searchParams.get("state");

    console.log("📋 Callback parámetros:", { 
      hasCode: !!code, 
      realmId, 
      state,
      fullUrl: request.url 
    });

    // Verificar que se recibieron los parámetros necesarios
    if (!code) {
      throw new Error("No se recibió el código de autorización");
    }

    if (!realmId) {
      throw new Error("No se recibió el ID de la empresa (realmId)");
    }

    console.log("🔑 Intercambiando código por tokens...");
    
    // Intercambiar el código por tokens de acceso
    const tokens = await exchangeCodeForTokens(code);

    console.log("✅ Tokens obtenidos exitosamente");

    // Guardar los tokens en la base de datos del usuario
    await saveQuickBooksTokens(session.user.id, tokens, realmId);

    console.log("💾 Tokens guardados en BD para user:", session.user.email, "companyId:", realmId);

    // Redirigir al usuario a la página de éxito con parámetros específicos
    const successUrl = new URL("/integrations/quickbooks", request.url);
    successUrl.searchParams.set("status", "success");
    successUrl.searchParams.set("company", realmId);
    successUrl.searchParams.set("connected", "true");
    
    console.log("🎯 Redirigiendo a:", successUrl.toString());

    return NextResponse.redirect(successUrl.toString());
  } catch (error: any) {
    console.error("❌ Error en callback de QuickBooks:", error);

    // Redirigir a una página de error con más información
    const errorUrl = new URL("/integrations/quickbooks", request.url);
    errorUrl.searchParams.set("error", "callback_failed");
    errorUrl.searchParams.set("message", encodeURIComponent(error.message));
    errorUrl.searchParams.set("timestamp", Date.now().toString());

    console.log("🚨 Redirigiendo a error:", errorUrl.toString());

    return NextResponse.redirect(errorUrl.toString());
  }
}
