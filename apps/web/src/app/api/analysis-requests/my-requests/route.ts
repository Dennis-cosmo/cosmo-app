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

    console.log("My requests - Session data:", {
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
    console.log("Using API URL for my-requests:", apiUrl);
    const backendResponse = await fetch(
      `${apiUrl}/analysis-requests/my-requests`,
      {
        headers: {
          Authorization: authorizationHeader,
          "Content-Type": "application/json",
        },
      }
    );

    if (!backendResponse.ok) {
      return NextResponse.json(
        { error: "Error al obtener solicitudes" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error getting my requests:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
