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

    const { searchParams } = new URL(request.url);
    const keywords = searchParams.get("keywords");

    if (!keywords) {
      return NextResponse.json(
        { error: "Parámetro 'keywords' requerido" },
        { status: 400 }
      );
    }

    const response = await internalApiClient.get(
      `/portfolios/benchmarks/search?keywords=${encodeURIComponent(keywords)}`,
      session.accessToken
    );

    return NextResponse.json({
      success: true,
      data: response.data || [],
      message: `Encontrados ${response.data?.length || 0} benchmarks para "${keywords}"`,
    });
  } catch (error: any) {
    console.error("Error en /api/portfolios/benchmarks/search:", error);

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
