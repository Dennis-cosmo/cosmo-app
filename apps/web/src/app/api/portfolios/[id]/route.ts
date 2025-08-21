import { NextRequest, NextResponse } from "next/server";
import { apiClient } from "../../../../lib/api-client";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Obtener el token de autorización del header
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Extraer el token del header "Bearer <token>"
    const token = authHeader.replace("Bearer ", "");

    // Usar el cliente configurado para obtener el portfolio específico
    const data = await apiClient.get(`/portfolios/${params.id}`, token);

    // Retornar la respuesta del API de NestJS
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en route handler de portfolio individual:", error);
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

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Usar el cliente configurado para actualizar el portfolio
    const data = await apiClient.put(`/portfolios/${params.id}`, body, token);

    // Retornar la respuesta del API de NestJS
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en route handler de portfolio individual:", error);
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Obtener el token de autorización del header
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Extraer el token del header "Bearer <token>"
    const token = authHeader.replace("Bearer ", "");

    // Usar el cliente configurado para eliminar el portfolio
    const data = await apiClient.delete(`/portfolios/${params.id}`, token);

    // Retornar la respuesta del API de NestJS
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en route handler de portfolio individual:", error);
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
