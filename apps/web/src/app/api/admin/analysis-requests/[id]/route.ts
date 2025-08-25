import { NextRequest, NextResponse } from "next/server";
import { getServerApiUrl } from "../../../../../lib/api-config";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    console.log('=== ADMIN GET REQUEST ===');
    console.log('Request ID:', params.id);
    
    // Verificar autorización de admin
    const authHeader = request.headers.get('authorization');
    console.log('Auth header present:', !!authHeader);
    
    if (!authHeader?.startsWith('Bearer ')) {
      console.log('ERROR: No valid auth header');
      return NextResponse.json({ error: "Token de autorización requerido" }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const expectedToken = process.env.TEMP_ADMIN_KEY || 'cosmo_temp_admin_2024_secure_key_789';
    console.log('Token check:', token === expectedToken);
    
    if (token !== expectedToken) {
      console.log('ERROR: Invalid admin token');
      return NextResponse.json({ error: "Token de administrador inválido" }, { status: 403 });
    }

    // Hacer request al backend API
    const apiUrl = getServerApiUrl();
    console.log('=== DETAILED API REQUEST DEBUG ===');
    console.log('Backend API URL:', apiUrl);
    console.log('SERVER_API_URL env:', process.env.SERVER_API_URL);
    console.log('NEXT_PUBLIC_API_URL env:', process.env.NEXT_PUBLIC_API_URL);
    console.log('Request ID:', params.id);
    console.log('Full backend URL:', `${apiUrl}/analysis-requests/${params.id}`);
    console.log('Authorization header:', authHeader ? 'Present' : 'Missing');
    
    const backendResponse = await fetch(
      `${apiUrl}/analysis-requests/${params.id}`,
      {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('Backend response status:', backendResponse.status);

    if (!backendResponse.ok) {
      const errorData = await backendResponse.text();
      console.log('Backend error:', errorData);
      return NextResponse.json(
        { error: "Error al obtener la solicitud" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Error getting analysis request:', error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}