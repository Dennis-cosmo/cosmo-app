import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { getServerApiUrl } from '../../../../../lib/api-urls';
import jwt from 'jsonwebtoken';

export async function GET(
  request: NextRequest,
  { params }: { params: { activityId: string } }
) {
  try {
    // Verificar autenticación
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('❌ No session found for activity history request');
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const { activityId } = params;
    const url = new URL(request.url);
    const limit = url.searchParams.get('limit') || '10';

    console.log(`🔍 Activity history request for ID: ${activityId}, limit: ${limit}`);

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

    // Construir URL del backend
    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ai/activity-history/${activityId}?limit=${limit}`;
    
    console.log('🔄 Proxying activity history request to:', apiUrl);

    // Hacer petición al backend
    const backendResponse = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': authorizationHeader,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Backend activity history response status:', backendResponse.status);
    
    // Si es 404, devolver respuesta vacía exitosa (no hay análisis)
    if (backendResponse.status === 404) {
      return NextResponse.json({
        activityId,
        activityName: `Actividad ${activityId}`,
        totalAnalyses: 0,
        analyses: [],
        trends: {
          sustainabilityTrend: "stable",
          averageSustainabilityScore: 0,
          bestScore: 0,
          worstScore: 0,
          totalAmountAnalyzed: 0,
        },
        cumulativeData: {
          totalCumulativePercentage: 0,
          monthlyAccumulation: [],
          quarterlyAccumulation: [],
          yearlyAccumulation: [],
          progressSummary: {
            totalMonths: 0,
            averageMonthlyImprovement: 0,
            bestMonth: null,
            worstMonth: null,
            trendDirection: "stable",
            cumulativeGrowth: 0,
            totalImprovementMonths: 0,
            improvementRate: 0,
          },
          timeSpan: {
            startDate: "",
            endDate: "",
            totalDays: 0,
            totalAnalyses: 0,
          },
        },
      });
    }

    // Si hay otro error, devolver error
    if (!backendResponse.ok) {
      console.error('❌ Backend activity history error:', backendResponse.status, backendResponse.statusText);
      return NextResponse.json(
        { 
          error: 'Error en el backend',
          status: backendResponse.status,
          statusText: backendResponse.statusText
        },
        { status: backendResponse.status }
      );
    }

    // Verificar content-type
    const contentType = backendResponse.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('❌ Backend returned non-JSON response. Content-Type:', contentType);
      const responseText = await backendResponse.text();
      console.error('❌ Response text:', responseText.substring(0, 500));
      
      return NextResponse.json(
        { error: 'Error del servidor: Respuesta HTML inesperada. Verifica la configuración del API.' },
        { status: 502 }
      );
    }

    // Parsear y devolver respuesta
    const data = await backendResponse.json();
    console.log('✅ Activity history data received from backend');
    
    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error: any) {
    console.error('❌ Error in activity history API route:', error);
    
    return NextResponse.json(
      { 
        error: 'Error interno del servidor',
        message: error.message || 'Error desconocido'
      },
      { status: 500 }
    );
  }
}