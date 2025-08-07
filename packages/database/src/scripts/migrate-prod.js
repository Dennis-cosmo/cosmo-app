#!/usr/bin/env node

const { DataSource } = require("typeorm");
const path = require("path");

// Cargar variables de entorno de forma segura
try {
  const { config: dotenvConfig } = require("dotenv");
  const rootEnvPath = path.resolve(__dirname, "../../../../.env");
  dotenvConfig({ path: rootEnvPath });
  console.log("✅ Variables de entorno cargadas desde .env");
} catch (error) {
  console.log(
    "⚠️ No se pudo cargar .env, usando variables de entorno del sistema"
  );
}

// Importar la configuración de TypeORM compilada
const AppDataSource = require("../config/typeorm").default;

async function runMigrations() {
  try {
    console.log("🗄️ Iniciando migraciones de base de datos...");

    // Inicializar la conexión con timeout
    const initPromise = AppDataSource.initialize();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error("Timeout connecting to database")),
        30000
      )
    );

    await Promise.race([initPromise, timeoutPromise]);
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

    // En producción, no fallar completamente si las migraciones fallan
    if (process.env.NODE_ENV === "production") {
      console.log("⚠️ Continuando sin migraciones en producción...");
      process.exit(0);
    } else {
      process.exit(1);
    }
  }
}

// Ejecutar migraciones
runMigrations();
