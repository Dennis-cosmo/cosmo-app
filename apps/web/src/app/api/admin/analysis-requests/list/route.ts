import { NextRequest, NextResponse } from "next/server";
import { getServerApiUrl } from "../../../../../lib/api-config";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    console.log("=== ADMIN LIST REQUESTS ===");

    // Verificar autorización de admin
    const authHeader = request.headers.get("authorization");
    console.log("Auth header present:", !!authHeader);

    if (!authHeader?.startsWith("Bearer ")) {
      console.log("ERROR: No valid auth header");
      return NextResponse.json(
        { error: "Token de autorización requerido" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const expectedToken =
      process.env.TEMP_ADMIN_KEY || "cosmo_temp_admin_2024_secure_key_789";
    console.log("Token check:", token === expectedToken);

    if (token !== expectedToken) {
      console.log("ERROR: Invalid admin token");
      return NextResponse.json(
        { error: "Token de administrador inválido" },
        { status: 403 }
      );
    }

    // Hacer request al backend API para obtener solicitudes pendientes
    const apiUrl = getServerApiUrl();
    console.log("Backend API URL:", apiUrl);
    console.log(
      "Making backend request to:",
      `${apiUrl}/analysis-requests/admin/pending`
    );

    const backendResponse = await fetch(
      `${apiUrl}/analysis-requests/admin/pending?adminKey=${expectedToken}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Backend response status:", backendResponse.status);

    if (!backendResponse.ok) {
      const errorData = await backendResponse.text();
      console.log("Backend error:", errorData);
      return NextResponse.json(
        { error: "Error al obtener las solicitudes" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    console.log("Found requests:", data.requests?.length || 0);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error listing analysis requests:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
