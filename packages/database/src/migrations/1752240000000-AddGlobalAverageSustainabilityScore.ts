import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddGlobalAverageSustainabilityScore1752240000000
  implements MigrationInterface
{
  name = "AddGlobalAverageSustainabilityScore1752240000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Agregar campo globalAverageSustainabilityScore a company_profiles
    await queryRunner.addColumn(
      "company_profiles",
      new TableColumn({
        name: "global_average_sustainability_score",
        type: "decimal",
        precision: 5,
        scale: 2,
        isNullable: true,
        comment: "Promedio global de sostenibilidad de todos los análisis",
      })
    );

    console.log(
      "✅ Campo global_average_sustainability_score agregado a company_profiles"
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover campo globalAverageSustainabilityScore
    await queryRunner.dropColumn(
      "company_profiles",
      "global_average_sustainability_score"
    );

    console.log(
      "✅ Campo global_average_sustainability_score removido de company_profiles"
    );
  }
}
