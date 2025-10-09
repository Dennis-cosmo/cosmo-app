import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { getServerApiUrl } from "../../../../lib/api-urls";
import jwt from "jsonwebtoken";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Verificar sesión
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: "No autorizado - sin sesión" },
        { status: 401 }
      );
    }

    console.log("Session data:", {
      hasAccessToken: !!session.accessToken,
      userId: session.user?.id,
      email: session.user?.email,
    });

    // Si no hay accessToken, generar token temporal usando JWT_SECRET (como hace el backend)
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

    // Hacer request al backend API (usar SERVER_API_URL para comunicación entre contenedores)
    const apiUrl = getServerApiUrl();
    console.log("🔄 Analysis status: Using API URL:", apiUrl);
    const backendResponse = await fetch(`${apiUrl}/analysis-requests/status`, {
      headers: {
        Authorization: authorizationHeader,
        "Content-Type": "application/json",
      },
    });

    console.log("📡 Analysis status backend response:", backendResponse.status);

    if (!backendResponse.ok) {
      console.error(
        "❌ Analysis status backend error:",
        backendResponse.status,
        backendResponse.statusText
      );
      return NextResponse.json(
        {
          error: "Error al verificar estado de acceso",
          status: backendResponse.status,
        },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    console.log("✅ Analysis status data received");
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error checking analysis access:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
