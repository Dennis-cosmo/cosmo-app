import { NextResponse } from "next/server";
import axios from "axios";

/**
 * Este endpoint actúa como proxy para obtener todos los sectores de taxonomía
 * desde nuestro API backend.
 */
export async function GET() {
  console.log("API Web - Obteniendo sectores de taxonomía");
  try {
    // Obtener URL del API desde variables de entorno
    const apiUrl =
      process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000";
    console.log(`Usando API URL: ${apiUrl} para obtener sectores de taxonomía`);

    // Llamada al backend
    const response = await axios.get(`${apiUrl}/taxonomy/sectors`);

    console.log(
      `Recibidos ${response.data.length} sectores de taxonomía desde el API`
    );

    // Comprobar si los datos tienen la estructura correcta
    if (Array.isArray(response.data) && response.data.length > 0) {
      const sectors = response.data.map((sector: any) => {
        // Asegurarse de que cada sector tenga los campos necesarios
        return {
          id: sector.id || 0,
          name: sector.name || "Sector sin nombre",
          originalName: sector.originalName || sector.name || "",
        };
      });

      // Ordenar los sectores por nombre para mejor presentación
      sectors.sort((a, b) => a.name.localeCompare(b.name));

      return NextResponse.json(sectors);
    } else {
      console.error(
        "Formato de datos incorrecto recibido del API para sectores"
      );
      return NextResponse.json([]);
    }
  } catch (error: any) {
    console.error("Error al obtener sectores de taxonomía:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
