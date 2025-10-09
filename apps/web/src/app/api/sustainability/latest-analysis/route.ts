import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import { getServerApiUrl } from "../../../../lib/api-urls";
import jwt from "jsonwebtoken";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const session = await getServerSession(authOptions);

    if (!session) {
      console.log("❌ No session found for latest analysis request");
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    console.log("🔄 Latest sustainability analysis request");

    // Si no hay accessToken, generar token temporal usando JWT_SECRET
    let authorizationHeader;
    if (session.accessToken) {
      authorizationHeader = `Bearer ${session.accessToken}`;
    } else {
      // Generar token temporal con los datos de sesión disponibles
      const tempToken = jwt.sign(
        {
          id: session.user?.id,
          email: session.user?.email,
        },
        process.env.JWT_SECRET || "fallback_secret",
        { expiresIn: "1h" }
      );
      authorizationHeader = `Bearer ${tempToken}`;
    }

    // Construir URL del backend
    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ai/latest-sustainability-analysis`;

    console.log("🔄 Proxying latest analysis request to:", apiUrl);

    // Hacer petición al backend
    const backendResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: authorizationHeader,
        "Content-Type": "application/json",
      },
    });

    console.log(
      "📡 Backend latest analysis response status:",
      backendResponse.status
    );

    // Si es 404, devolver respuesta vacía exitosa (no hay análisis)
    if (backendResponse.status === 404) {
      return NextResponse.json(
        { message: "No analysis found", data: null },
        { status: 200 }
      );
    }

    // Si hay otro error, devolver error
    if (!backendResponse.ok) {
      console.error(
        "❌ Backend latest analysis error:",
        backendResponse.status,
        backendResponse.statusText
      );
      return NextResponse.json(
        {
          error: "Error en el backend",
          status: backendResponse.status,
          statusText: backendResponse.statusText,
        },
        { status: backendResponse.status }
      );
    }

    // Verificar content-type
    const contentType = backendResponse.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      console.error(
        "❌ Backend returned non-JSON response. Content-Type:",
        contentType
      );
      const responseText = await backendResponse.text();
      console.error("❌ Response text:", responseText.substring(0, 500));

      return NextResponse.json(
        {
          error:
            "Error del servidor: Respuesta HTML inesperada. Verifica la configuración del API.",
        },
        { status: 502 }
      );
    }

    // Parsear y devolver respuesta
    const data = await backendResponse.json();
    console.log("✅ Latest analysis data received from backend");

    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error: any) {
    console.error("❌ Error in latest analysis API route:", error);

    return NextResponse.json(
      {
        error: "Error interno del servidor",
        message: error.message || "Error desconocido",
      },
      { status: 500 }
    );
  }
}
