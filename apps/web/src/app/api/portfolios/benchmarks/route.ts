import { NextRequest, NextResponse } from "next/server";
import { apiClient } from "../../../../lib/api-client";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Obtener el token de autorización del header
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Extraer el token del header "Bearer <token>"
    const token = authHeader.replace("Bearer ", "");

    // Usar el cliente configurado
    const data = await apiClient.getBenchmarks(token);

    // Retornar la respuesta del API de NestJS
    return NextResponse.json(data);
  } catch (error) {
    console.error("💥 Error en route handler de benchmarks:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Error desconocido";

    return NextResponse.json(
      {
        error: "Error interno del servidor",
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
