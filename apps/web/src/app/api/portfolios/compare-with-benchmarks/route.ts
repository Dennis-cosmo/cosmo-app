import { NextRequest, NextResponse } from "next/server";
import { apiClient } from "../../../../lib/api-client";

export async function POST(request: NextRequest) {
  console.log("🔄 Route handler de comparación llamado");

  try {
    // Obtener el token de autorización del header
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Extraer el token del header "Bearer <token>"
    const token = authHeader.replace("Bearer ", "");

    // Obtener el body de la petición
    const body = await request.json();

    console.log("🌐 Haciendo petición de comparación usando apiClient...");

    // Usar el cliente configurado
    const data = await apiClient.comparePortfoliosWithBenchmarks(body, token);

    console.log("✅ Comparación completada");

    // Retornar la respuesta del API de NestJS
    return NextResponse.json(data);
  } catch (error) {
    console.error("💥 Error en route handler de comparación:", error);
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
