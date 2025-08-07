#!/usr/bin/env ts-node

import { DataSource } from "typeorm";
import { config as dotenvConfig } from "dotenv";
import path from "path";

// Cargar variables de entorno de forma segura
try {
  const rootEnvPath = path.resolve(__dirname, "../../../../.env");
  dotenvConfig({ path: rootEnvPath });
  console.log("✅ Variables de entorno cargadas desde .env");
} catch (error) {
  console.log(
    "⚠️ No se pudo cargar .env, usando variables de entorno del sistema"
  );
}

// Importar la configuración de TypeORM
import AppDataSource from "../config/typeorm";

async function runMigrations() {
  try {
    console.log("🗄️ Iniciando migraciones de base de datos...");

    // Inicializar la conexión
    await AppDataSource.initialize();
    console.log("✅ Conexión a la base de datos establecida");

    // Ejecutar migraciones
    const migrations = await AppDataSource.runMigrations();
    console.log(
      `✅ Migraciones ejecutadas: ${migrations.length} migraciones aplicadas`
    );

    // Cerrar conexión
    await AppDataSource.destroy();
    console.log("✅ Conexión cerrada");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error durante las migraciones:", error);
    process.exit(1);
  }
}

// Ejecutar migraciones
runMigrations();
