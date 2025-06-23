import { MigrationInterface, QueryRunner } from "typeorm";

export class ConsolidateOrganizationName1750398636170
  implements MigrationInterface
{
  name = "ConsolidateOrganizationName1750398636170";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Agregar la nueva columna organizationName
    await queryRunner.query(
      `ALTER TABLE "users" ADD "organizationName" character varying`
    );

    // 2. Consolidar datos existentes de los tres campos en organizationName
    await queryRunner.query(`
            UPDATE "users" 
            SET "organizationName" = COALESCE("companyName", "bankName", "fundName")
            WHERE "companyName" IS NOT NULL OR "bankName" IS NOT NULL OR "fundName" IS NOT NULL
        `);

    // 3. Eliminar las columnas antiguas
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "companyName"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "bankName"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "fundName"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 1. Recrear las columnas originales
    await queryRunner.query(
      `ALTER TABLE "users" ADD "companyName" character varying`
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "bankName" character varying`
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "fundName" character varying`
    );

    // 2. Redistribuir datos según el tipo de registro
    await queryRunner.query(`
            UPDATE "users" 
            SET "companyName" = "organizationName"
            WHERE "registrationType" = 'company' AND "organizationName" IS NOT NULL
        `);

    await queryRunner.query(`
            UPDATE "users" 
            SET "bankName" = "organizationName"
            WHERE "registrationType" = 'bank' AND "organizationName" IS NOT NULL
        `);

    await queryRunner.query(`
            UPDATE "users" 
            SET "fundName" = "organizationName"
            WHERE "registrationType" = 'investment' AND "organizationName" IS NOT NULL
        `);

    // 3. Eliminar la columna consolidada
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "organizationName"`
    );
  }
}
