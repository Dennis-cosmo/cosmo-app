import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { internalApiClient } from "@cosmo/web/lib/api-client";

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { symbol } = params;

    if (!symbol) {
      return NextResponse.json(
        { error: "Símbolo del benchmark requerido" },
        { status: 400 }
      );
    }

    const response = await internalApiClient.get(
      `/portfolios/benchmarks/${symbol}`,
      session.accessToken
    );

    return NextResponse.json({
      success: true,
      data: response.data,
      message: `Datos del benchmark ${symbol} cargados exitosamente`,
    });
  } catch (error: any) {
    console.error(`Error en /api/portfolios/benchmarks/[symbol]:`, error);

    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        details: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
