import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { internalApiClient } from "@cosmo/web/lib/api-client";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const response = await internalApiClient.get(
      "/portfolios/benchmarks/popular",
      session.accessToken
    );

    // Verificar si la respuesta está vacía por rate limit
    const isEmpty = !response.data || response.data.length === 0;
    const isRateLimit = isEmpty && response.message?.includes("rate limit");

    return NextResponse.json({
      success: true,
      data: response.data || [],
      message: isRateLimit
        ? "Rate limit alcanzado. Los datos se actualizarán mañana."
        : "Benchmarks populares cargados exitosamente",
    });
  } catch (error: any) {
    console.error("Error en /api/portfolios/benchmarks/popular:", error);

    // Verificar si es un error de rate limit
    const isRateLimit =
      error.message?.includes("rate limit") ||
      error.details?.includes("rate limit") ||
      error.response?.data?.message?.includes("rate limit");

    return NextResponse.json(
      {
        success: false,
        error: isRateLimit
          ? "Rate limit alcanzado. Los datos se actualizarán mañana."
          : "Error interno del servidor",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
