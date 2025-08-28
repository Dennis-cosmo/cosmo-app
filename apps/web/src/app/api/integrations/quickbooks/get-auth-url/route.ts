import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";

// Import local functions to avoid path issues
const generateAuthUrl = (state: string): string => {
  const clientId = process.env.QUICKBOOKS_CLIENT_ID;
  const clientSecret = process.env.QUICKBOOKS_CLIENT_SECRET;
  const redirectUri = process.env.QUICKBOOKS_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "Configuración de QuickBooks incompleta. Faltan variables de entorno: QUICKBOOKS_CLIENT_ID, QUICKBOOKS_CLIENT_SECRET, QUICKBOOKS_REDIRECT_URI"
    );
  }

  const baseUrl = "https://appcenter.intuit.com/connect/oauth2";
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    scope: "com.intuit.quickbooks.accounting",
    redirect_uri: redirectUri,
    state,
  });

  return `${baseUrl}?${params.toString()}`;
};

// Marcar como ruta dinámica para evitar pre-renderizado estático
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ruta para obtener la URL de autorización de QuickBooks
 * GET /api/integrations/quickbooks/get-auth-url
 * POST /api/integrations/quickbooks/get-auth-url
 */
export async function GET(request: NextRequest) {
  return handleAuthUrlRequest(request);
}

export async function POST(request: NextRequest) {
  return handleAuthUrlRequest(request);
}

async function handleAuthUrlRequest(request: NextRequest) {
  console.log("🚀 Obteniendo URL de autorización de QuickBooks");

  const envVars = {
    QUICKBOOKS_CLIENT_ID: process.env.QUICKBOOKS_CLIENT_ID ? "SET" : "NOT SET",
    QUICKBOOKS_CLIENT_SECRET: process.env.QUICKBOOKS_CLIENT_SECRET
      ? "SET"
      : "NOT SET",
    QUICKBOOKS_REDIRECT_URI: process.env.QUICKBOOKS_REDIRECT_URI || "NOT SET",
    QUICKBOOKS_ENVIRONMENT: process.env.QUICKBOOKS_ENVIRONMENT || "NOT SET",
    NODE_ENV: process.env.NODE_ENV,
  };

  console.log("🔧 Environment variables check:", envVars);

  try {
    // Check environment variables first
    if (
      !process.env.QUICKBOOKS_CLIENT_ID ||
      !process.env.QUICKBOOKS_CLIENT_SECRET ||
      !process.env.QUICKBOOKS_REDIRECT_URI
    ) {
      console.error("❌ Missing QuickBooks environment variables");
      return NextResponse.json(
        {
          error: "QuickBooks not configured",
          message:
            "Las variables de entorno de QuickBooks no están configuradas en el servidor",
          missingVars: envVars,
        },
        { status: 500 }
      );
    }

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
    console.log("🔧 Calling generateAuthUrl with state:", state);
    const authUrl = generateAuthUrl(state);

    console.log("🔗 URL de autorización generada:", authUrl);

    // Devolver la URL como JSON
    return NextResponse.json({
      authUrl,
      state,
      debug: {
        envConfigured: true,
        userAuthenticated: true,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("❌ Error al generar URL de autorización:", error);
    console.error("❌ Error stack:", error.stack);
    console.error("❌ Error details:", {
      name: error.name,
      message: error.message,
      cause: error.cause,
    });

    return NextResponse.json(
      {
        error: "Error al generar URL de autorización",
        message: error.message,
        envVars: envVars,
        stack: error.stack,
      },
      { status: 500 }
    );
  }
}
