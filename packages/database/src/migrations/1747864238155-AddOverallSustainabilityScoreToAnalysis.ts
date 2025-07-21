import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOverallSustainabilityScoreToAnalysis1747864238155
  implements MigrationInterface
{
  name = "AddOverallSustainabilityScoreToAnalysis1747864238155";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar si la tabla existe antes de intentar modificarla
    const tableExists = await queryRunner.hasTable("sustainability_analysis_results");
    
    if (tableExists) {
      await queryRunner.query(`
              ALTER TABLE "sustainability_analysis_results" 
              ADD COLUMN "overall_sustainability_score" DECIMAL(5,2) NULL
          `);
    } else {
      console.log("⚠️  Table 'sustainability_analysis_results' does not exist, skipping migration");
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Verificar si la tabla existe antes de intentar modificarla
    const tableExists = await queryRunner.hasTable("sustainability_analysis_results");
    
    if (tableExists) {
      await queryRunner.query(`
              ALTER TABLE "sustainability_analysis_results" 
              DROP COLUMN "overall_sustainability_score"
          `);
    } else {
      console.log("⚠️  Table 'sustainability_analysis_results' does not exist, skipping revert");
    }
  }
}
