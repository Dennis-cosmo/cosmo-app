import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { getServerApiUrl } from "../../../../../lib/api-urls";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const session = await getServerSession(authOptions);

    if (!session) {
      console.log("❌ No session found for GHG dashboard request");
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Obtener token de la sesión
    const accessToken = session.accessToken;
    if (!accessToken) {
      console.log("❌ No access token found in session for GHG dashboard");
      return NextResponse.json(
        { error: "Token de acceso no disponible" },
        { status: 401 }
      );
    }

    // Construir URL del backend
    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ghg/dashboard/latest-calculation`;

    console.log("🔄 Proxying GHG request to:", apiUrl);

    // Hacer petición al backend
    const backendResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    console.log("📡 Backend GHG response status:", backendResponse.status);

    if (backendResponse.status >= 400) {
      console.error("❌ GHG Backend error details:", {
        status: backendResponse.status,
        statusText: backendResponse.statusText,
        url: apiUrl,
      });
    }

    // Si es 404, devolver respuesta vacía exitosa (no hay cálculos)
    if (backendResponse.status === 404) {
      return NextResponse.json({
        success: true,
        data: null,
        message: "No hay cálculos GHG disponibles",
      });
    }

    // Si hay otro error, devolver error
    if (!backendResponse.ok) {
      console.error(
        "❌ Backend GHG error:",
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
        { error: "El backend no devolvió una respuesta JSON válida" },
        { status: 502 }
      );
    }

    // Parsear y devolver respuesta
    const data = await backendResponse.json();
    console.log("✅ GHG calculation data received from backend");

    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error: any) {
    console.error("❌ Error in GHG dashboard API route:", error);

    return NextResponse.json(
      {
        error: "Error interno del servidor",
        message: error.message || "Error desconocido",
      },
      { status: 500 }
    );
  }
}
