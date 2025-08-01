import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFinancialProfileFields1751234567891
  implements MigrationInterface
{
  name = "AddFinancialProfileFields1751234567891";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Información financiera detallada
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "totalAssets" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "totalLiabilities" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "equity" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "ebitda" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "operatingCashFlow" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "freeCashFlow" decimal(15,2)`
    );

    // Métricas de sostenibilidad financiera
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "sustainableRevenueRatio" decimal(5,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "sustainableTurnover" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "sustainableCapex" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "sustainableOpex" decimal(15,2)`
    );

    // Información de financiamiento verde
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "greenFinancingInstruments" text`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "totalGreenFinancing" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "greenFinancingRatio" decimal(5,2)`
    );

    // Información de inversores y stakeholders
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "investorTypes" text`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "totalFundingRaised" decimal(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "lastFundingRound" character varying`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "lastFundingAmount" decimal(15,2)`
    );

    // Métricas de riesgo ESG
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "esgRiskScore" decimal(5,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "esgRiskFactors" text`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "climateRiskScore" decimal(5,2)`
    );

    // Información de reporting y compliance
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "reportingFrameworks" text`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "hasEsgReport" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "hasCarbonDisclosure" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ADD "hasSustainabilityAudit" boolean NOT NULL DEFAULT false`
    );

    // Índices para optimización de consultas
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_sustainable_revenue_ratio" ON "company_profiles" ("sustainableRevenueRatio")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_green_financing_ratio" ON "company_profiles" ("greenFinancingRatio")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_esg_risk_score" ON "company_profiles" ("esgRiskScore")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_climate_risk_score" ON "company_profiles" ("climateRiskScore")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_total_funding_raised" ON "company_profiles" ("totalFundingRaised")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar índices
    await queryRunner.query(
      `DROP INDEX "IDX_company_profiles_total_funding_raised"`
    );
    await queryRunner.query(
      `DROP INDEX "IDX_company_profiles_climate_risk_score"`
    );
    await queryRunner.query(`DROP INDEX "IDX_company_profiles_esg_risk_score"`);
    await queryRunner.query(
      `DROP INDEX "IDX_company_profiles_green_financing_ratio"`
    );
    await queryRunner.query(
      `DROP INDEX "IDX_company_profiles_sustainable_revenue_ratio"`
    );

    // Eliminar columnas de reporting y compliance
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "hasSustainabilityAudit"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "hasCarbonDisclosure"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "hasEsgReport"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "reportingFrameworks"`
    );

    // Eliminar métricas de riesgo ESG
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "climateRiskScore"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "esgRiskFactors"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "esgRiskScore"`
    );

    // Eliminar información de inversores
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "lastFundingAmount"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "lastFundingRound"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "totalFundingRaised"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "investorTypes"`
    );

    // Eliminar información de financiamiento verde
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "greenFinancingRatio"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "totalGreenFinancing"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "greenFinancingInstruments"`
    );

    // Eliminar métricas de sostenibilidad financiera
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "sustainableOpex"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "sustainableCapex"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "sustainableTurnover"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "sustainableRevenueRatio"`
    );

    // Eliminar información financiera detallada
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "freeCashFlow"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "operatingCashFlow"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "ebitda"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "equity"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "totalLiabilities"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN "totalAssets"`
    );
  }
}
