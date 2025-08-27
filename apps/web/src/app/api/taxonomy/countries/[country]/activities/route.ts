import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  request: Request,
  { params }: { params: { country: string } }
) {
  try {
    const { country } = params;
    const { searchParams } = new URL(request.url);
    const sectorId = searchParams.get("sectorId");

    console.log(
      `Obteniendo actividades para país: ${country}`,
      sectorId ? `y sector: ${sectorId}` : ""
    );

    // En Docker, usamos la variable API_INTERNAL_URL para contenedor api
    const apiUrl =
      process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL;
    console.log("API URL para actividades por país:", apiUrl);

    try {
      // Construir la URL con parámetros opcionales
      const queryParams = sectorId ? `?sectorId=${sectorId}` : "";
      const activitiesResponse = await axios.get(
        `${apiUrl}/taxonomy/countries/${country}/activities${queryParams}`,
        {
          timeout: 10000,
        }
      );

      // Verificar que la respuesta sea un array
      if (Array.isArray(activitiesResponse.data)) {
        console.log(
          `Actividades obtenidas del backend para ${country}: ${activitiesResponse.data.length}`
        );

        // Procesar las actividades para asegurar que tienen sectorName
        const processedActivities = activitiesResponse.data.map(
          (activity: any) => ({
            ...activity,
            sectorName:
              activity.sector?.name ||
              activity.sectorName ||
              `Sector ${activity.sectorId}`,
            naceCodes: activity.naceCodes || [],
          })
        );

        return NextResponse.json(processedActivities);
      } else {
        console.error(
          `Respuesta de API no es un array para actividades ${country}:`,
          activitiesResponse.data
        );
        return NextResponse.json([], { status: 200 });
      }
    } catch (apiError: any) {
      console.error(
        `Error al conectar con API (${apiUrl}) para actividades país ${country}:`,
        apiError.message
      );

      // Fallback: devolver array vacío
      return NextResponse.json([], { status: 200 });
    }
  } catch (error) {
    console.error(`Error general al obtener actividades para país:`, error);
    return NextResponse.json([], { status: 500 });
  }
}
