import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCompanyTypeField1756760386734 implements MigrationInterface {
  name = "AddCompanyTypeField1756760386734";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear enum para tipo de empresa
    await queryRunner.query(`
      CREATE TYPE "public"."company_profiles_companytype_enum" AS ENUM('private', 'public', 'state_owned', 'cooperative', 'non_profit')
    `);

    // Añadir columna companyType a la tabla company_profiles
    await queryRunner.query(`
      ALTER TABLE "company_profiles" 
      ADD COLUMN "companyType" "public"."company_profiles_companytype_enum" NOT NULL DEFAULT 'private'
    `);

    // Crear índice para optimizar consultas por tipo de empresa
    await queryRunner.query(`
      CREATE INDEX "IDX_company_profiles_company_type" ON "company_profiles" ("companyType")
    `);

    // Crear índice compuesto para optimizar consultas por tipo y visibilidad
    await queryRunner.query(`
      CREATE INDEX "IDX_company_profiles_type_visibility" ON "company_profiles" ("companyType", "visibilityStatus")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar índices
    await queryRunner.query(`
      DROP INDEX "IDX_company_profiles_type_visibility"
    `);

    await queryRunner.query(`
      DROP INDEX "IDX_company_profiles_company_type"
    `);

    // Eliminar columna
    await queryRunner.query(`
      ALTER TABLE "company_profiles" DROP COLUMN "companyType"
    `);

    // Eliminar enum
    await queryRunner.query(`
      DROP TYPE "public"."company_profiles_companytype_enum"
    `);
  }
}
