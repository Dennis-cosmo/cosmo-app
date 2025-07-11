import { MigrationInterface, QueryRunner } from "typeorm";

export class FixProcessingTimeMsType1751263000000
  implements MigrationInterface
{
  name = "FixProcessingTimeMsType1751263000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar si la tabla existe antes de intentar modificarla
    const tableExists = await queryRunner.hasTable(
      "sustainability_analysis_results"
    );

    if (tableExists) {
      // Cambiar el tipo de processing_time_ms de integer a bigint
      await queryRunner.query(
        `ALTER TABLE "sustainability_analysis_results" ALTER COLUMN "processing_time_ms" TYPE bigint`
      );
    } else {
      console.log(
        "⚠️  Table 'sustainability_analysis_results' does not exist, skipping migration"
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Verificar si la tabla existe antes de intentar revertir
    const tableExists = await queryRunner.hasTable(
      "sustainability_analysis_results"
    );

    if (tableExists) {
      // Revertir el cambio de bigint a integer
      await queryRunner.query(
        `ALTER TABLE "sustainability_analysis_results" ALTER COLUMN "processing_time_ms" TYPE integer`
      );
    } else {
      console.log(
        "⚠️  Table 'sustainability_analysis_results' does not exist, skipping revert"
      );
    }
  }
}
