import { MigrationInterface, QueryRunner } from "typeorm";

export class FixPortfolioKPINumericPrecision1755323471028
  implements MigrationInterface
{
  name = "FixPortfolioKPINumericPrecision1755323471028";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Solo corregir la precisión de los campos numéricos en portfolio_kpis
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ALTER COLUMN "value" TYPE numeric(18,4)`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ALTER COLUMN "targetValue" TYPE numeric(18,4)`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ALTER COLUMN "previousValue" TYPE numeric(18,4)`
    );

    // Corregir la precisión de los campos financieros en company_profiles
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalGreenInvestment" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "annualRevenue" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalAssets" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalLiabilities" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "equity" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "ebitda" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "operatingCashFlow" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "freeCashFlow" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "sustainableTurnover" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "sustainableCapex" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "sustainableOpex" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalGreenFinancing" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalFundingRaised" TYPE numeric(18,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "lastFundingAmount" TYPE numeric(18,2)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir los cambios de portfolio_kpis
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ALTER COLUMN "value" TYPE numeric(10,4)`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ALTER COLUMN "targetValue" TYPE numeric(10,4)`
    );
    await queryRunner.query(
      `ALTER TABLE "portfolio_kpis" ALTER COLUMN "previousValue" TYPE numeric(10,4)`
    );

    // Revertir los cambios de company_profiles
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalGreenInvestment" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "annualRevenue" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalAssets" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalLiabilities" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "equity" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "ebitda" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "operatingCashFlow" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "freeCashFlow" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "sustainableTurnover" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "sustainableCapex" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "sustainableOpex" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalGreenFinancing" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "totalFundingRaised" TYPE numeric(15,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" ALTER COLUMN "lastFundingAmount" TYPE numeric(15,2)`
    );
  }
}
