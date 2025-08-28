import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";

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
      fullUrl: request.url,
    });

    // Verificar que se recibieron los parámetros necesarios
    if (!code) {
      throw new Error("No se recibió el código de autorización");
    }

    if (!realmId) {
      throw new Error("No se recibió el ID de la empresa (realmId)");
    }

    console.log("🔑 Intercambiando código por tokens usando el backend...");

    // Usar el backend para intercambiar el código por tokens
    const apiUrl = process.env.SERVER_API_URL || "http://localhost:4000";
    const response = await fetch(
      `${apiUrl}/integrations/quickbooks/exchange-tokens`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          code,
          companyId: realmId,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Error en intercambio de tokens: ${response.statusText}`);
    }

    const result = await response.json();
    console.log("✅ Tokens intercambiados exitosamente:", result);

    console.log(
      "💾 Tokens guardados en BD para user:",
      session.user.email,
      "companyId:",
      realmId
    );

    // Redirigir al usuario a la página de éxito con parámetros específicos
    const baseUrl =
      process.env.NEXTAUTH_URL ||
      process.env.FRONTEND_URL ||
      "http://localhost:3000";
    const successUrl = new URL("/integrations/quickbooks", baseUrl);
    successUrl.searchParams.set("status", "success");
    successUrl.searchParams.set("company", realmId);
    successUrl.searchParams.set("connected", "true");

    // Indicar si está en modo mock
    if (result.data?.mockMode) {
      successUrl.searchParams.set("mock", "true");
      console.log("🎭 Conexión establecida en modo de desarrollo (mock)");
    }

    console.log("🎯 Redirigiendo a:", successUrl.toString());

    return NextResponse.redirect(successUrl.toString());
  } catch (error: any) {
    console.error("❌ Error en callback de QuickBooks:", error);

    // Redirigir a una página de error con más información
    const baseUrl =
      process.env.NEXTAUTH_URL ||
      process.env.FRONTEND_URL ||
      "http://localhost:3000";
    const errorUrl = new URL("/integrations/quickbooks", baseUrl);
    errorUrl.searchParams.set("error", "callback_failed");
    errorUrl.searchParams.set("message", encodeURIComponent(error.message));
    errorUrl.searchParams.set("timestamp", Date.now().toString());

    console.log("🚨 Redirigiendo a error:", errorUrl.toString());

    return NextResponse.redirect(errorUrl.toString());
  }
}
