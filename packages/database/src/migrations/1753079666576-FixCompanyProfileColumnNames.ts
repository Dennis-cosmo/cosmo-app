import { MigrationInterface, QueryRunner } from "typeorm";

export class FixCompanyProfileColumnNames1753079666576
  implements MigrationInterface
{
  name = "FixCompanyProfileColumnNames1753079666576";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar si la columna latestAnalysisId existe (camelCase)
    const table = await queryRunner.getTable("company_profiles");
    const hasLatestAnalysisId = table?.findColumnByName("latestAnalysisId");
    const hasLatestAnalysisIdSnake = table?.findColumnByName("latest_analysis_id");

    if (hasLatestAnalysisId && !hasLatestAnalysisIdSnake) {
      // Renombrar la columna de camelCase a snake_case
      await queryRunner.query(
        `ALTER TABLE "company_profiles" RENAME COLUMN "latestAnalysisId" TO "latest_analysis_id"`
      );
    }

    // Verificar y corregir otros nombres de columnas que puedan estar en camelCase
    const columnsToCheck = [
      { camelCase: "profileCompletionPercentage", snakeCase: "profile_completion_percentage" },
      { camelCase: "lastUpdatedByUser", snakeCase: "last_updated_by_user" },
      { camelCase: "approvalRequestedAt", snakeCase: "approval_requested_at" },
      { camelCase: "approvedAt", snakeCase: "approved_at" },
      { camelCase: "viewsCount", snakeCase: "views_count" },
      { camelCase: "inquiriesCount", snakeCase: "inquiries_count" },
      { camelCase: "createdAt", snakeCase: "created_at" },
      { camelCase: "updatedAt", snakeCase: "updated_at" },
    ];

    for (const column of columnsToCheck) {
      const hasCamelCase = table?.findColumnByName(column.camelCase);
      const hasSnakeCase = table?.findColumnByName(column.snakeCase);

      if (hasCamelCase && !hasSnakeCase) {
        await queryRunner.query(
          `ALTER TABLE "company_profiles" RENAME COLUMN "${column.camelCase}" TO "${column.snakeCase}"`
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir los cambios si es necesario
    const table = await queryRunner.getTable("company_profiles");
    
    const columnsToRevert = [
      { camelCase: "latestAnalysisId", snakeCase: "latest_analysis_id" },
      { camelCase: "profileCompletionPercentage", snakeCase: "profile_completion_percentage" },
      { camelCase: "lastUpdatedByUser", snakeCase: "last_updated_by_user" },
      { camelCase: "approvalRequestedAt", snakeCase: "approval_requested_at" },
      { camelCase: "approvedAt", snakeCase: "approved_at" },
      { camelCase: "viewsCount", snakeCase: "views_count" },
      { camelCase: "inquiriesCount", snakeCase: "inquiries_count" },
      { camelCase: "createdAt", snakeCase: "created_at" },
      { camelCase: "updatedAt", snakeCase: "updated_at" },
    ];

    for (const column of columnsToRevert) {
      const hasSnakeCase = table?.findColumnByName(column.snakeCase);
      const hasCamelCase = table?.findColumnByName(column.camelCase);

      if (hasSnakeCase && !hasCamelCase) {
        await queryRunner.query(
          `ALTER TABLE "company_profiles" RENAME COLUMN "${column.snakeCase}" TO "${column.camelCase}"`
        );
      }
    }
  }
} 