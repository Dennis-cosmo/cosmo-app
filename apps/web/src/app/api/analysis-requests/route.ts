import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { getServerApiUrl } from "../../../lib/api-config";
import jwt from 'jsonwebtoken';

export async function POST(request: NextRequest) {
  try {
    // Verificar sesión
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado - sin sesión" }, { status: 401 });
    }
    
    console.log('Session data:', { 
      hasAccessToken: !!session.accessToken, 
      userId: session.user?.id,
      email: session.user?.email 
    });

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

    // Obtener datos del cuerpo de la request
    const body = await request.json();

    // Hacer request al backend API (usar SERVER_API_URL para comunicación entre contenedores)
    const apiUrl = getServerApiUrl();
    console.log('Usando API URL:', apiUrl);
    const backendResponse = await fetch(
      `${apiUrl}/analysis-requests`,
      {
        method: 'POST',
        headers: {
          'Authorization': authorizationHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    if (!backendResponse.ok) {
      const errorData = await backendResponse.json().catch(() => ({}));
      console.error('Backend error:', {
        status: backendResponse.status,
        statusText: backendResponse.statusText,
        errorData
      });
      return NextResponse.json(
        { error: errorData.message || "Error al crear solicitud" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Error creating analysis request:', error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}