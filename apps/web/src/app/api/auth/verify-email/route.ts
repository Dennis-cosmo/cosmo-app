import { NextRequest, NextResponse } from "next/server";

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

const API_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL;

export async function GET(request: NextRequest) {
  try {
    // Obtener el token del query parameter
    const searchParams = request.nextUrl.searchParams;
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Token de verificación requerido" },
        { status: 400 }
      );
    }

    console.log(`Verificando email con token: ${token.substring(0, 10)}...`);

    // Hacer petición al backend
    const response = await fetch(
      `${API_URL}/auth/verify-email?token=${token}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const result = await response.json();

    // Devolver la respuesta del backend
    if (!response.ok) {
      console.error("Error del backend en verificación:", result);
      return NextResponse.json(
        {
          success: false,
          message: result.message || "Error al verificar el email",
        },
        { status: response.status }
      );
    }

    console.log("Verificación exitosa:", result);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error en el proxy de verificación:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Error en el procesamiento de la verificación",
      },
      { status: 500 }
    );
  }
}
