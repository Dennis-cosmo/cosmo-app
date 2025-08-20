import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPortfolioBusinessFieldsOnly1755252678135
  implements MigrationInterface
{
  name = "AddPortfolioBusinessFieldsOnly1755252678135";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear enums para portfolios
    await queryRunner.query(
      `CREATE TYPE "public"."portfolios_visibility_enum" AS ENUM('private', 'public')`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."portfolios_investmentstrategy_enum" AS ENUM('esg_focused', 'sustainable_growth', 'impact_investing', 'green_tech', 'diversified')`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."portfolios_riskprofile_enum" AS ENUM('conservative', 'moderate', 'aggressive')`
    );

    // Crear tabla portfolios con todos los campos de negocio
    await queryRunner.query(`CREATE TABLE "portfolios" (
            "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
            "user_id" uuid NOT NULL,
            "name" character varying NOT NULL,
            "description" text,
            "visibility" "public"."portfolios_visibility_enum" NOT NULL DEFAULT 'private',
            "totalInvestment" numeric(15,2),
            "targetReturn" numeric(5,2),
            "investmentStrategy" "public"."portfolios_investmentstrategy_enum",
            "riskProfile" "public"."portfolios_riskprofile_enum",
            "targetDate" date,
            "isActive" boolean NOT NULL DEFAULT true,
            "benchmark" character varying(100),
            "created_by" character varying,
            "updated_by" character varying,
            "version" integer NOT NULL DEFAULT '1',
            "metadata" jsonb,
            "created_at" TIMESTAMP NOT NULL DEFAULT now(),
            "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
            "deleted_at" TIMESTAMP,
            CONSTRAINT "PK_488aa6e9b219d1d9087126871ae" PRIMARY KEY ("id")
        )`);

    // Crear índices para portfolios
    await queryRunner.query(
      `CREATE INDEX "IDX_57fba72db5ac40768b40f0ecfa" ON "portfolios" ("user_id")`
    );

    // Crear tabla portfolio_companies con campos de negocio
    await queryRunner.query(`CREATE TABLE "portfolio_companies" (
            "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
            "portfolio_id" uuid NOT NULL,
            "company_profile_id" uuid NOT NULL,
            "weight" numeric(5,2) NOT NULL,
            "investmentAmount" numeric(15,2),
            "entryDate" date,
            "exitDate" date,
            "entryReason" character varying(100),
            "exitReason" character varying(100),
            "isActive" boolean NOT NULL DEFAULT true,
            "performance" numeric(5,2),
            "notes" text,
            "created_at" TIMESTAMP NOT NULL DEFAULT now(),
            "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
            CONSTRAINT "PK_0972262961bff81b6cd5647ab85" PRIMARY KEY ("id")
        )`);

    // Crear índices para portfolio_companies
    await queryRunner.query(
      `CREATE INDEX "IDX_51073c833a502905beedfaae72" ON "portfolio_companies" ("portfolio_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e730265c09b97ef99844a5db4c" ON "portfolio_companies" ("company_profile_id")`
    );

    // Crear enums para portfolio KPIs
    await queryRunner.query(`CREATE TYPE "public"."portfolio_kpis_kpitype_enum" AS ENUM(
            'companies_count', 'total_weight', 'total_investment', 'avg_sustainability_score', 'avg_taxonomy_alignment',
            'taxonomy_alignment', 'sustainable_turnover', 'sustainable_capex', 'sustainable_opex',
            'sustainable_revenue_ratio', 'labor_litigation_ratio', 'environmental_litigation_ratio',
            'portfolio_esg_score', 'sector_diversification', 'geographic_diversification', 'risk_level',
            'revenue_growth', 'profit_margin', 'debt_to_equity', 'current_ratio',
            'sustainable_capex_ratio', 'sustainable_opex_ratio', 'green_financing_ratio',
            'green_bond_allocation', 'sustainability_linked_financing', 'esg_risk_score',
            'climate_risk_score', 'transition_risk_score', 'carbon_intensity',
            'energy_efficiency', 'water_efficiency', 'portfolio_financial_performance',
            'portfolio_esg_performance', 'portfolio_green_financing_exposure'
        )`);

    await queryRunner.query(
      `CREATE TYPE "public"."portfolio_kpis_period_enum" AS ENUM('daily', 'weekly', 'monthly', 'quarterly', 'yearly')`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."portfolio_kpis_trend_enum" AS ENUM('up', 'down', 'stable')`
    );

    // Crear tabla portfolio_kpis con campos de negocio
    await queryRunner.query(`CREATE TABLE "portfolio_kpis" (
            "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
            "portfolio_id" uuid NOT NULL,
            "kpiType" "public"."portfolio_kpis_kpitype_enum" NOT NULL,
            "value" numeric(10,4) NOT NULL,
            "targetValue" numeric(10,4),
            "previousValue" numeric(10,4),
            "period" "public"."portfolio_kpis_period_enum" NOT NULL DEFAULT 'monthly',
            "periodStart" date,
            "periodEnd" date,
            "trend" "public"."portfolio_kpis_trend_enum",
            "isCustom" boolean NOT NULL DEFAULT false,
            "unit" character varying,
            "formula" text,
            "explanation" text,
            "calculated_at" TIMESTAMP NOT NULL DEFAULT now(),
            "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
            CONSTRAINT "PK_a06a496cf126599148a9b3a35af" PRIMARY KEY ("id")
        )`);

    // Crear índices para portfolio_kpis
    await queryRunner.query(
      `CREATE INDEX "IDX_7fe44c7381f3965dce8b4f5168" ON "portfolio_kpis" ("portfolio_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_906871eac71e66d91208e175eb" ON "portfolio_kpis" ("kpiType")`
    );

    // Crear foreign keys
    await queryRunner.query(
      `ALTER TABLE "portfolios" ADD CONSTRAINT "FK_57fba72db5ac40768b40f0ecfa1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_companies" ADD CONSTRAINT "FK_51073c833a502905beedfaae72d" FOREIGN KEY ("portfolio_id") REFERENCES "portfolios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_companies" ADD CONSTRAINT "FK_e730265c09b97ef99844a5db4c6" FOREIGN KEY ("company_profile_id") REFERENCES "company_profiles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ADD CONSTRAINT "FK_7fe44c7381f3965dce8b4f5168d" FOREIGN KEY ("portfolio_id") REFERENCES "portfolios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar foreign keys
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" DROP CONSTRAINT "FK_7fe44c7381f3965dce8b4f5168d"`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_companies" DROP CONSTRAINT "FK_e730265c09b97ef99844a5db4c6"`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_companies" DROP CONSTRAINT "FK_51073c833a502905beedfaae72d"`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolios" DROP CONSTRAINT "FK_57fba72db5ac40768b40f0ecfa1"`
    );

    // Eliminar índices
    await queryRunner.query(
      `DROP INDEX "public"."IDX_906871eac71e66d91208e175eb"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7fe44c7381f3965dce8b4f5168"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e730265c09b97ef99844a5db4c"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_51073c833a502905beedfaae72"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_57fba72db5ac40768b40f0ecfa"`
    );

    // Eliminar tablas
    await queryRunner.query(`DROP TABLE "portfolio_kpis"`);
    await queryRunner.query(`DROP TABLE "portfolio_companies"`);
    await queryRunner.query(`DROP TABLE "portfolios"`);

    // Eliminar enums
    await queryRunner.query(`DROP TYPE "public"."portfolio_kpis_trend_enum"`);
    await queryRunner.query(`DROP TYPE "public"."portfolio_kpis_period_enum"`);
    await queryRunner.query(`DROP TYPE "public"."portfolio_kpis_kpitype_enum"`);
    await queryRunner.query(`DROP TYPE "public"."portfolios_riskprofile_enum"`);
    await queryRunner.query(
      `DROP TYPE "public"."portfolios_investmentstrategy_enum"`
    );
    await queryRunner.query(`DROP TYPE "public"."portfolios_visibility_enum"`);
  }
}
