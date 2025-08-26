import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(
  request: Request,
  { params }: { params: { country: string } }
) {
  try {
    const { country } = params;
    
    console.log(`Obteniendo sectores para país: ${country}`);

    // En Docker, usamos la variable API_INTERNAL_URL para contenedor api
    const apiUrl =
      process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL;
    console.log("API URL para sectores por país:", apiUrl);

    try {
      // Obtener sectores desde nuestra API backend
      const sectorsResponse = await axios.get(
        `${apiUrl}/taxonomy/countries/${country}/sectors`,
        {
          timeout: 5000,
        }
      );

      // Verificar que la respuesta sea un array
      if (Array.isArray(sectorsResponse.data)) {
        console.log(
          `Sectores obtenidos del backend para ${country}: ${sectorsResponse.data.length}`
        );

        return NextResponse.json(sectorsResponse.data);
      } else {
        console.error(
          `Respuesta de API no es un array para ${country}:`,
          sectorsResponse.data
        );
        return NextResponse.json([], { status: 200 });
      }
    } catch (apiError: any) {
      console.error(
        `Error al conectar con API (${apiUrl}) para país ${country}:`,
        apiError.message
      );
      
      // Fallback: devolver array vacío
      return NextResponse.json([], { status: 200 });
    }
  } catch (error) {
    console.error(`Error general al obtener sectores para país:`, error);
    return NextResponse.json([], { status: 500 });
  }
}