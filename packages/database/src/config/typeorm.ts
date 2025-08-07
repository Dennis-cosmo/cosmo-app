import { DataSource, DataSourceOptions } from "typeorm";
import path from "path";

// Cargar variables de entorno solo en desarrollo
// En producción las variables vienen del contenedor
if (process.env.NODE_ENV !== "production") {
  try {
    // Importar dotenv dinámicamente solo en desarrollo
    const { config: dotenvConfig } = require("dotenv");
    const rootEnvPath = path.resolve(__dirname, "../../../../.env");
    dotenvConfig({ path: rootEnvPath });
    console.log(`✅ Dev mode: Loaded config from root .env`);
  } catch (error) {
    console.log(
      `⚠️ No .env file found at root or dotenv not available, using environment variables`
    );
  }
} else {
  console.log(`🏭 Production mode: Using environment variables from container`);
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

let connectionBaseOptions: Partial<DataSourceOptions>;

if (DATABASE_URL) {
  const isAwsRds = DATABASE_URL.includes("rds.amazonaws.com");

  if (isAwsRds) {
    // For AWS RDS, parse URL and use individual parameters to ensure SSL config works
    console.log(`🔗 AWS RDS detected, using individual connection parameters`);
    const url = new URL(DATABASE_URL);
    connectionBaseOptions = {
      host: url.hostname,
      port: parseInt(url.port) || 5432,
      username: url.username,
      password: url.password,
      database: url.pathname.slice(1), // Remove leading slash
    };
  } else {
    console.log(`🔗 Using DATABASE_URL connection`);
    connectionBaseOptions = {
      url: DATABASE_URL,
    };
  }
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
  type: "postgres" as const,
  ...connectionBaseOptions,
  entities: [path.join(__dirname, "../entities/**/*.entity.{ts,js}")],
  migrations: [path.join(__dirname, "../migrations/**/*.{ts,js}")],
  synchronize: false, // Should be false for a migration-based workflow
  logging: NODE_ENV === "development" ? ["query", "error"] : ["error"],

  // SSL configuration for AWS RDS
  ssl:
    NODE_ENV === "production" ||
    DATABASE_URL?.includes("rds.amazonaws.com") ||
    DB_HOST?.includes("rds.amazonaws.com")
      ? { rejectUnauthorized: false }
      : false,
} as DataSourceOptions;

console.log(
  `🗄️ TypeORM config loaded for environment: ${NODE_ENV || "development"}`
);
console.log(`🔗 Database config: ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`);
console.log(`🔐 SSL config: ${JSON.stringify((config as any).ssl)}`);

const AppDataSource = new DataSource(config);
export default AppDataSource;
