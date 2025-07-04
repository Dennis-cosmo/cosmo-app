const { config: dotenvConfig } = require("dotenv");
const { DataSource } = require("typeorm");
const path = require("path");

// Cargar variables de entorno solo en desarrollo
// En producción las variables vienen del contenedor
if (process.env.NODE_ENV !== "production") {
  try {
    const rootEnvPath = path.resolve(__dirname, "../../../../.env");
    dotenvConfig({ path: rootEnvPath });
    console.log(`✅ Dev mode: Loaded config from root .env`);
  } catch (error) {
    console.log(`⚠️ No .env file found at root, using environment variables`);
  }
}

// Variables de base de datos homologadas - una sola fuente de verdad
const {
  DATABASE_URL,
  NODE_ENV,

  // Variables principales (estas son las que usaremos)
  DB_HOST = process.env.DATABASE_HOST ||
    process.env.POSTGRES_HOST ||
    "localhost",
  DB_PORT = process.env.DATABASE_PORT || process.env.POSTGRES_PORT || "5432",
  DB_USER = process.env.DATABASE_USER ||
    process.env.POSTGRES_USER ||
    "postgres",
  DB_PASSWORD = process.env.DATABASE_PASSWORD ||
    process.env.POSTGRES_PASSWORD ||
    "postgres",
  DB_NAME = process.env.DATABASE_DB || process.env.POSTGRES_DB || "cosmo_dev",
} = process.env;

let connectionBaseOptions = {};

if (DATABASE_URL) {
  console.log(`🔗 Using DATABASE_URL connection`);
  connectionBaseOptions = {
    url: DATABASE_URL,
  };
} else {
  // Usar variables homologadas
  const host = DB_HOST;
  const port = parseInt(DB_PORT, 10);
  const username = DB_USER;
  const password = DB_PASSWORD;
  const database = DB_NAME;

  console.log(
    `🔗 Using individual connection params: ${username}@${host}:${port}/${database}`
  );

  connectionBaseOptions = {
    host,
    port,
    username,
    password,
    database,
  };
}

const config = {
  type: "postgres",
  ...connectionBaseOptions,
  entities: [path.join(__dirname, "../entities/**/*.entity.{ts,js}")],
  migrations: [path.join(__dirname, "../migrations/**/*.{ts,js}")],
  synchronize: false, // Should be false for a migration-based workflow
  logging: NODE_ENV === "development" ? ["query", "error"] : ["error"],
  // Ensure proper SSL configuration for production
  // Use this if the database requires SSL and you are connecting over the internet
  // ssl: NODE_ENV === "production" ? { rejectUnauthorized: false } : false,

  // SSL disabled for internal Docker network connections
  ssl: false,
};

console.log(
  `🗄️ TypeORM config loaded for environment: ${NODE_ENV || "development"}`
);
console.log(`🔗 Database config: ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`);

const AppDataSource = new DataSource(config);
module.exports = AppDataSource;
