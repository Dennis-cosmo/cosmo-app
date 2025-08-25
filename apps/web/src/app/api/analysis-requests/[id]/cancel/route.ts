import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { getServerApiUrl } from "../../../../../lib/api-config";
import jwt from 'jsonwebtoken';

interface RouteParams {
  params: {
    id: string;
  };
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Verificar sesión
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado - sin sesión" }, { status: 401 });
    }

    // Si no hay accessToken, generar token temporal usando JWT_SECRET
    let authorizationHeader;
    if (session.accessToken) {
      authorizationHeader = `Bearer ${session.accessToken}`;
    } else {
      // Generar token temporal con los datos de sesión disponibles
      const tempToken = jwt.sign(
        { 
          id: session.user?.id, 
          email: session.user?.email 
        }, 
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '1h' }
      );
      authorizationHeader = `Bearer ${tempToken}`;
    }

    // Hacer request al backend API
    const apiUrl = getServerApiUrl();
    const backendResponse = await fetch(
      `${apiUrl}/analysis-requests/${params.id}/cancel`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': authorizationHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!backendResponse.ok) {
      const errorData = await backendResponse.json().catch(() => ({ error: 'Error desconocido' }));
      return NextResponse.json(
        { error: errorData.message || errorData.error || "Error al cancelar la solicitud" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Error cancelling analysis request:', error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}