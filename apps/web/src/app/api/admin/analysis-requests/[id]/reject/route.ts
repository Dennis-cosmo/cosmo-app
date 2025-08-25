import { NextRequest, NextResponse } from "next/server";
import { getServerApiUrl } from "../../../../../../lib/api-config";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    // Verificar autorización de admin
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: "Token de autorización requerido" }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const expectedToken = process.env.TEMP_ADMIN_KEY || 'cosmo_temp_admin_2024_secure_key_789';
    
    if (token !== expectedToken) {
      return NextResponse.json({ error: "Token de administrador inválido" }, { status: 403 });
    }

    // Obtener el cuerpo de la solicitud
    const body = await request.json();

    // Hacer request al backend API
    const apiUrl = getServerApiUrl();
    const backendResponse = await fetch(
      `${apiUrl}/analysis-requests/${params.id}/reject`,
      {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    if (!backendResponse.ok) {
      const errorData = await backendResponse.json().catch(() => ({ error: 'Error desconocido' }));
      return NextResponse.json(
        { error: errorData.message || "Error al rechazar la solicitud" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Error rejecting analysis request:', error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}