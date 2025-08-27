import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  request: Request,
  { params }: { params: { country: string } }
) {
  try {
    const { country } = params;
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    if (!query || query.trim().length < 3) {
      return NextResponse.json([], { status: 200 });
    }

    console.log(
      `Buscando actividades para país: ${country}, query: "${query}"`
    );

    // En Docker, usamos la variable API_INTERNAL_URL para contenedor api
    const apiUrl =
      process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL;
    console.log("API URL para búsqueda de actividades por país:", apiUrl);

    try {
      // Buscar actividades en el backend
      const searchResponse = await axios.get(
        `${apiUrl}/taxonomy/countries/${country}/activities/search?query=${encodeURIComponent(query)}`,
        {
          timeout: 10000,
        }
      );

      // Verificar que la respuesta sea un array
      if (Array.isArray(searchResponse.data)) {
        console.log(
          `Resultados de búsqueda obtenidos del backend para ${country}: ${searchResponse.data.length}`
        );

        // Procesar los resultados para asegurar que tienen sectorName
        const processedResults = searchResponse.data.map((activity: any) => ({
          ...activity,
          sectorName:
            activity.sector?.name ||
            activity.sectorName ||
            `Sector ${activity.sectorId}`,
          naceCodes: activity.naceCodes || [],
        }));

        return NextResponse.json(processedResults);
      } else {
        console.error(
          `Respuesta de búsqueda no es un array para ${country}:`,
          searchResponse.data
        );
        return NextResponse.json([], { status: 200 });
      }
    } catch (apiError: any) {
      console.error(
        `Error al conectar con API (${apiUrl}) para búsqueda ${country}:`,
        apiError.message
      );

      // Fallback: devolver array vacío
      return NextResponse.json([], { status: 200 });
    }
  } catch (error) {
    console.error(`Error general al buscar actividades para país:`, error);
    return NextResponse.json([], { status: 500 });
  }
}
