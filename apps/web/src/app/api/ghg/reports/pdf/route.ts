import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { getServerApiUrl } from '../../../../../lib/api-urls';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('❌ No session found for GHG PDF report request');
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const accessToken = session.accessToken;
    if (!accessToken) {
      console.log('❌ No access token found in session for GHG PDF report');
      return NextResponse.json(
        { error: 'Token de acceso no disponible' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ghg/reports/pdf`;
    
    console.log('🔄 Proxying GHG PDF report request to:', apiUrl);

    const backendResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    console.log('📡 Backend GHG PDF report response status:', backendResponse.status);
    
    if (!backendResponse.ok) {
      console.error('❌ Backend GHG PDF report error:', backendResponse.status, backendResponse.statusText);
      return NextResponse.json(
        { 
          error: 'Error en el backend',
          status: backendResponse.status,
          statusText: backendResponse.statusText
        },
        { status: backendResponse.status }
      );
    }

    // For PDF responses, we need to handle binary data
    const contentType = backendResponse.headers.get('content-type');
    if (contentType?.includes('application/pdf')) {
      const pdfBuffer = await backendResponse.arrayBuffer();
      console.log('✅ GHG PDF report generated successfully');
      
      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="reporte_emisiones_ghg.pdf"',
        },
      });
    } else {
      // If not PDF, treat as JSON
      const data = await backendResponse.json();
      console.log('✅ GHG PDF report response received');
      
      return NextResponse.json(data, {
        status: backendResponse.status,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

  } catch (error: any) {
    console.error('❌ Error in GHG PDF report API route:', error);
    
    return NextResponse.json(
      { 
        error: 'Error interno del servidor',
        message: error.message || 'Error desconocido'
      },
      { status: 500 }
    );
  }
}