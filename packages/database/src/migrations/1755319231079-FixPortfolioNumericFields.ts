import { MigrationInterface, QueryRunner } from "typeorm";

export class FixPortfolioNumericFields1755319231079
  implements MigrationInterface
{
  name = "FixPortfolioNumericFields1755319231079";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Solo corregir el campo targetReturn para permitir valores más grandes
    await queryRunner.query(
      `ALTER TABLE "portfolios" ALTER COLUMN "targetReturn" TYPE numeric(10,2)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir el cambio
    await queryRunner.query(
      `ALTER TABLE "portfolios" ALTER COLUMN "targetReturn" TYPE numeric(5,2)`
    );
  }
}
