import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../auth/[...nextauth]/route';
import { getServerApiUrl } from '../../../../../../lib/api-urls';

interface RouteParams {
  params: {
    calculationId: string;
  };
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('❌ No session found for GHG calculation execute');
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const accessToken = session.accessToken;
    if (!accessToken) {
      console.log('❌ No access token found in session for GHG calculation execute');
      return NextResponse.json(
        { error: 'Token de acceso no disponible' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ghg/calculations/${params.calculationId}/calculate`;
    
    console.log('🔄 Proxying GHG calculation execute to:', apiUrl);

    const backendResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    console.log('📡 Backend GHG calculation execute response status:', backendResponse.status);
    
    if (!backendResponse.ok) {
      console.error('❌ Backend GHG calculation execute error:', backendResponse.status, backendResponse.statusText);
      return NextResponse.json(
        { 
          error: 'Error en el backend',
          status: backendResponse.status,
          statusText: backendResponse.statusText
        },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    console.log('✅ GHG calculation executed successfully');
    
    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error: any) {
    console.error('❌ Error in GHG calculation execute API route:', error);
    
    return NextResponse.json(
      { 
        error: 'Error interno del servidor',
        message: error.message || 'Error desconocido'
      },
      { status: 500 }
    );
  }
}