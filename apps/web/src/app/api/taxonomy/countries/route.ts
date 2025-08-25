import { NextResponse } from "next/server";
import axios from "axios";

export async function GET() {
  try {
    console.log("Obteniendo países disponibles para taxonomías");

    // En Docker, usamos la variable API_INTERNAL_URL para contenedor api
    const apiUrl =
      process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL;
    console.log("API URL para países:", apiUrl);

    try {
      // Obtener países desde nuestra API backend
      const countriesResponse = await axios.get(
        `${apiUrl}/taxonomy/countries`,
        {
          timeout: 5000,
        }
      );

      if (countriesResponse.data && countriesResponse.data.countries) {
        console.log(
          `Países obtenidos del backend: ${countriesResponse.data.countries.length}`
        );

        return NextResponse.json(countriesResponse.data);
      } else {
        console.error(
          "Respuesta de países no tiene formato esperado:",
          countriesResponse.data
        );
        
        // Fallback a países por defecto
        const fallbackCountries = {
          countries: [
            {
              code: "EU",
              name: "Unión Europea",
              flag: "🇪🇺",
              description: "Taxonomía de la Unión Europea",
            },
            {
              code: "CO",
              name: "Colombia",
              flag: "🇨🇴",
              description: "Taxonomía de Colombia",
            },
            {
              code: "CR",
              name: "Costa Rica",
              flag: "🇨🇷",
              description: "Taxonomía de Costa Rica",
            },
            {
              code: "PA",
              name: "Panamá",
              flag: "🇵🇦",
              description: "Taxonomía de Panamá",
            },
          ]
        };
        
        return NextResponse.json(fallbackCountries);
      }
    } catch (apiError: any) {
      console.error(
        `Error al conectar con API (${apiUrl}) para países:`,
        apiError.message
      );
      
      // Fallback a países por defecto
      const fallbackCountries = {
        countries: [
          {
            code: "EU",
            name: "Unión Europea",
            flag: "🇪🇺",
            description: "Taxonomía de la Unión Europea",
          },
          {
            code: "CO",
            name: "Colombia",
            flag: "🇨🇴",
            description: "Taxonomía de Colombia",
          },
          {
            code: "CR",
            name: "Costa Rica",
            flag: "🇨🇷",
            description: "Taxonomía de Costa Rica",
          },
          {
            code: "PA",
            name: "Panamá",
            flag: "🇵🇦",
            description: "Taxonomía de Panamá",
          },
        ]
      };
      
      return NextResponse.json(fallbackCountries);
    }
  } catch (error) {
    console.error("Error general al obtener países:", error);
    
    // Fallback final
    const fallbackCountries = {
      countries: [
        {
          code: "EU",
          name: "Unión Europea", 
          flag: "🇪🇺",
          description: "Taxonomía de la Unión Europea",
        }
      ]
    };
    
    return NextResponse.json(fallbackCountries, { status: 500 });
  }
}