import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOverallSustainabilityScoreToAnalysis1747864238155
  implements MigrationInterface
{
  name = "AddOverallSustainabilityScoreToAnalysis1747864238155";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "sustainability_analysis_results" 
            ADD COLUMN "overall_sustainability_score" DECIMAL(5,2) NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "sustainability_analysis_results" 
            DROP COLUMN "overall_sustainability_score"
        `);
  }
}
