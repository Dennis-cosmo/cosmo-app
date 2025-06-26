import "reflect-metadata";
import { DataSource } from "typeorm";
import path from "path";

// Entidades
export * from "./entities";

// Módulo de base de datos
export * from "./database.module";

// Configuración de conexión a base de datos
export const getDataSource = () => {
  const dataSource = new DataSource({
    type: "postgres",
    host: process.env.DATABASE_HOST || "localhost",
    port: parseInt(process.env.DATABASE_PORT || "5432"),
    username: process.env.DATABASE_USERNAME || "postgres",
    password: process.env.DATABASE_PASSWORD || "postgres123",
    database: process.env.DATABASE_NAME || "cosmo_dev",
    entities: [path.join(__dirname, "entities/**/*.entity{.ts,.js}")],
    migrations: [path.join(__dirname, "migrations/**/*{.ts,.js}")],
    logging: process.env.NODE_ENV === "development",
  });

  return dataSource;
};

// Datasource para migraciones
export const dataSource = getDataSource();
