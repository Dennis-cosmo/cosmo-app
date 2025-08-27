import { getServerApiUrl } from "./../../../../lib/api-urls";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

// En Docker usamos API_INTERNAL_URL, en local usamos NEXT_PUBLIC_API_URL
// API URL handled by getServerApiUrl()

export async function DELETE(request: NextRequest) {
  try {
    // Verificar que el usuario está autenticado
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Obtener el token de acceso
    const token = (session as any).accessToken;

    if (!token) {
      return NextResponse.json(
        { error: "Token de acceso no disponible" },
        { status: 401 }
      );
    }

    console.log(`Eliminando cuenta usando API URL: ${getServerApiUrl()}`);

    // Llamar al endpoint del backend
    const apiResponse = await fetch(
      `${getServerApiUrl()}/users/delete-account`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!apiResponse.ok) {
      const errorData = await apiResponse.text();
      console.error("Error del backend al eliminar cuenta:", errorData);
      return NextResponse.json(
        { error: "Error al eliminar la cuenta" },
        { status: apiResponse.status }
      );
    }

    const result = await apiResponse.json();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error en API route delete-account:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
