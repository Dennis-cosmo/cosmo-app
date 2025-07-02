import { MigrationInterface, QueryRunner } from "typeorm";

export class FixProcessingTimeMsType1751263000000
  implements MigrationInterface
{
  name = "FixProcessingTimeMsType1751263000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Cambiar el tipo de processing_time_ms de integer a bigint
    await queryRunner.query(
      `ALTER TABLE "sustainability_analysis_results" ALTER COLUMN "processing_time_ms" TYPE bigint`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir el cambio de bigint a integer
    await queryRunner.query(
      `ALTER TABLE "sustainability_analysis_results" ALTER COLUMN "processing_time_ms" TYPE integer`
    );
  }
}
