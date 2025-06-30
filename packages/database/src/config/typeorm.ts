import { config as dotenvConfig } from "dotenv";
import { DataSource, DataSourceOptions } from "typeorm";
import path from "path";

// Load .env file from multiple possible locations
const envPaths = [
  path.resolve(__dirname, "../../.env"), // packages/database/.env
  path.resolve(__dirname, "../../../../.env"), // root .env
  path.resolve(__dirname, "../../../../.env.hetzner.production"), // production env
];

// Try to load from different locations
for (const envPath of envPaths) {
  try {
    dotenvConfig({ path: envPath });
    console.log(`✅ Loaded config from: ${envPath}`);
    break;
  } catch (error) {
    // Continue to next path
  }
}

// Priority order for environment variables (more specific first)
const {
  DATABASE_URL,
  NODE_ENV,
  // Standard database variables
  DATABASE_HOST,
  DATABASE_PORT,
  DATABASE_USERNAME,
  DATABASE_PASSWORD,
  DATABASE_NAME,
  // Postgres-specific variables
  POSTGRES_HOST,
  POSTGRES_PORT,
  POSTGRES_USER,
  POSTGRES_PASSWORD,
  POSTGRES_DB,
  // Legacy variables for backward compatibility
  DB_HOST,
  DB_PORT,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
} = process.env;

let connectionBaseOptions: Partial<DataSourceOptions>;

if (DATABASE_URL) {
  console.log(`🔗 Using DATABASE_URL connection`);
  connectionBaseOptions = {
    url: DATABASE_URL,
  };
} else {
  // Use the most specific variables available, with fallbacks
  const host = DATABASE_HOST || POSTGRES_HOST || DB_HOST || "localhost";
  const port = parseInt(
    DATABASE_PORT || POSTGRES_PORT || DB_PORT || "5432",
    10
  );
  const username = DATABASE_USERNAME || POSTGRES_USER || DB_USER || "postgres";
  const password =
    DATABASE_PASSWORD || POSTGRES_PASSWORD || DB_PASSWORD || "postgres";
  const database = DATABASE_NAME || POSTGRES_DB || DB_NAME || "cosmo_dev";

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
  ssl: NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
};

console.log(
  `🗄️ TypeORM config loaded for environment: ${NODE_ENV || "development"}`
);

const AppDataSource = new DataSource(config as DataSourceOptions);
export default AppDataSource;
