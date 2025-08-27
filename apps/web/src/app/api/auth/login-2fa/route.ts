import { NextRequest, NextResponse } from "next/server";
import { getServerApiUrl } from "../../../../lib/api-urls";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(`${getServerApiUrl()}/auth/login-2fa`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.message || "Error en el login" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en login 2FA:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
