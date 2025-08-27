import { getServerApiUrl } from "./../../../../lib/api-urls";
import { NextRequest, NextResponse } from "next/server";

// API URL handled by getServerApiUrl()

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validar que el email esté presente
    if (!data.email) {
      return NextResponse.json(
        { success: false, message: "Email es requerido" },
        { status: 400 }
      );
    }

    console.log(`Reenviando email de verificación a: ${data.email}`);

    // Hacer petición al backend
    const response = await fetch(
      `${getServerApiUrl()}/auth/resend-verification`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    const result = await response.json();

    // Devolver la respuesta del backend
    if (!response.ok) {
      console.error("Error del backend en reenvío:", result);
      return NextResponse.json(
        {
          success: false,
          message: result.message || "Error al reenviar email de verificación",
        },
        { status: response.status }
      );
    }

    console.log("Reenvío exitoso:", result);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error en el proxy de reenvío:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Error en el procesamiento del reenvío",
      },
      { status: 500 }
    );
  }
}
