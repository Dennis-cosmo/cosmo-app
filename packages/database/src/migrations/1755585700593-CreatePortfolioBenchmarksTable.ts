import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreatePortfolioBenchmarksTable1755585700593 implements MigrationInterface {
  name = "CreatePortfolioBenchmarksTable1755585700593";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear el enum para tipos de benchmark
    await queryRunner.query(
      `CREATE TYPE "public"."portfolio_benchmarks_type_enum" AS ENUM('market_index', 'sector_specific', 'esg_focused', 'custom')`
    );

    // Crear tabla portfolio_benchmarks
    await queryRunner.createTable(
      new Table({
        name: "portfolio_benchmarks",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "uuid_generate_v4()",
          },
          {
            name: "name",
            type: "varchar",
            length: "255",
          },
          {
            name: "description",
            type: "text",
            isNullable: true,
          },
          {
            name: "type",
            type: "portfolio_benchmarks_type_enum",
          },
          {
            name: "composition",
            type: "jsonb",
          },
          {
            name: "metrics",
            type: "jsonb",
          },
          {
            name: "isActive",
            type: "boolean",
            default: true,
          },
          {
            name: "isDefault",
            type: "boolean",
            default: false,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "now()",
          },
          {
            name: "updated_at",
            type: "timestamp",
            default: "now()",
          },
        ],
      }),
      true
    );

    // Crear índice para el tipo
    await queryRunner.query(
      `CREATE INDEX "IDX_portfolio_benchmarks_type" ON "portfolio_benchmarks" ("type")`
    );

    // Insertar benchmarks por defecto
    await queryRunner.query(`
      INSERT INTO "portfolio_benchmarks" (name, description, type, composition, metrics, "isDefault") VALUES
      (
        'MSCI World ESG',
        'Índice global de empresas con alto desempeño ESG',
        'market_index',
        '{"companies": [{"companyId": "msci-world", "companyName": "MSCI World ESG Index", "weight": 1.0}], "sectors": {"technology": 0.25, "healthcare": 0.20, "financials": 0.15, "consumer": 0.15, "industrials": 0.10, "energy": 0.05, "materials": 0.05, "utilities": 0.05}, "regions": {"north_america": 0.65, "europe": 0.25, "asia_pacific": 0.10}}',
        '{"esgScore": 85, "taxonomyAlignment": 78, "carbonIntensity": 0.45, "volatility": 0.18, "sharpeRatio": 1.2, "totalReturn": 12.5}',
        true
      ),
      (
        'S&P 500 ESG',
        'Índice de las 500 empresas más grandes de EE.UU. con criterios ESG',
        'market_index',
        '{"companies": [{"companyId": "sp500-esg", "companyName": "S&P 500 ESG Index", "weight": 1.0}], "sectors": {"technology": 0.30, "healthcare": 0.15, "financials": 0.12, "consumer": 0.12, "industrials": 0.10, "energy": 0.05, "materials": 0.05, "utilities": 0.03, "real_estate": 0.03, "communications": 0.03, "other": 0.02}, "regions": {"north_america": 1.0}}',
        '{"esgScore": 82, "taxonomyAlignment": 75, "carbonIntensity": 0.52, "volatility": 0.20, "sharpeRatio": 1.1, "totalReturn": 11.8}',
        true
      ),
      (
        'EU Taxonomy Aligned',
        'Benchmark enfocado en empresas alineadas con la Taxonomía de la UE',
        'esg_focused',
        '{"companies": [{"companyId": "eu-taxonomy", "companyName": "EU Taxonomy Aligned Index", "weight": 1.0}], "sectors": {"renewable_energy": 0.35, "sustainable_transport": 0.25, "green_buildings": 0.20, "clean_tech": 0.15, "sustainable_agriculture": 0.05}, "regions": {"europe": 0.70, "north_america": 0.20, "asia_pacific": 0.10}}',
        '{"esgScore": 92, "taxonomyAlignment": 95, "carbonIntensity": 0.15, "volatility": 0.22, "sharpeRatio": 1.4, "totalReturn": 15.2}',
        true
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("portfolio_benchmarks");
    await queryRunner.query(`DROP TYPE "public"."portfolio_benchmarks_type_enum"`);
  }
}

