/**
 * Script simplificado para poblar inicialmente la base de datos con datos de taxonomía EU
 *
 * Uso:
 * - Asegúrate de tener configuradas las variables de entorno para la conexión a la base de datos
 * - Ejecuta con: npm run taxonomy:populate
 */

import { NestFactory } from "@nestjs/core";
import { AppModule } from "../../app.module";
import { TaxonomyLoaderService } from "../services/taxonomy-loader.service";
import * as dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config();

async function populateTaxonomyData() {
  console.log("Iniciando población de datos de taxonomía EU...");

  let app;

  try {
    // Crear aplicación NestJS
    app = await NestFactory.createApplicationContext(AppModule);

    // Obtener el servicio de carga de taxonomías
    const taxonomyLoaderService = app.get(TaxonomyLoaderService);

    // Cargar taxonomía EU desde la API
    console.log("Cargando taxonomía EU desde API externa...");
    const result = await taxonomyLoaderService.loadEUTaxonomy();

    console.log("Resultado de la carga:");
    console.log(result.message);

    if (!result.success) {
      console.error("Se encontraron errores durante la carga");
      throw new Error(result.message);
    } else {
      console.log("Población de datos de taxonomía EU completada exitosamente");
    }
  } catch (error: any) {
    console.error(`Error en población de datos: ${error.message}`);
    throw error;
  } finally {
    // Cerrar aplicación NestJS
    if (app) {
      await app.close();
    }
  }
}

// Ejecutar el script
populateTaxonomyData()
  .then(() => {
    console.log("Script completado exitosamente");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error ejecutando el script:", error);
    process.exit(1);
  });
