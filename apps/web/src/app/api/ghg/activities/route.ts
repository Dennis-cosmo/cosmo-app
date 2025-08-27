import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { getServerApiUrl } from '../../../../lib/api-urls';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('❌ No session found for GHG activities request');
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const accessToken = session.accessToken;
    if (!accessToken) {
      console.log('❌ No access token found in session for GHG activities');
      return NextResponse.json(
        { error: 'Token de acceso no disponible' },
        { status: 401 }
      );
    }

    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ghg/activities`;
    
    console.log('🔄 Proxying GHG activities request to:', apiUrl);

    const backendResponse = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Backend GHG activities response status:', backendResponse.status);
    
    if (!backendResponse.ok) {
      console.error('❌ Backend GHG activities error:', backendResponse.status, backendResponse.statusText);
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
    console.log('✅ GHG activities data received from backend');
    
    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error: any) {
    console.error('❌ Error in GHG activities API route:', error);
    
    return NextResponse.json(
      { 
        error: 'Error interno del servidor',
        message: error.message || 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('❌ No session found for GHG activities creation');
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const accessToken = session.accessToken;
    if (!accessToken) {
      console.log('❌ No access token found in session for GHG activities creation');
      return NextResponse.json(
        { error: 'Token de acceso no disponible' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ghg/activities`;
    
    console.log('🔄 Proxying GHG activities creation to:', apiUrl);

    const backendResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    console.log('📡 Backend GHG activities creation response status:', backendResponse.status);
    
    if (!backendResponse.ok) {
      console.error('❌ Backend GHG activities creation error:', backendResponse.status, backendResponse.statusText);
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
    console.log('✅ GHG activity created successfully');
    
    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error: any) {
    console.error('❌ Error in GHG activities creation API route:', error);
    
    return NextResponse.json(
      { 
        error: 'Error interno del servidor',
        message: error.message || 'Error desconocido'
      },
      { status: 500 }
    );
  }
}