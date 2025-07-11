import { MigrationInterface, QueryRunner } from "typeorm";

export class AddQuickBooksColumns1752228885448 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Agregar columnas de QuickBooks a la tabla users
        await queryRunner.query(`
            ALTER TABLE "users" 
            ADD COLUMN "quickbooksCompanyId" character varying,
            ADD COLUMN "quickbooksAccessToken" character varying,
            ADD COLUMN "quickbooksRefreshToken" character varying
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remover columnas de QuickBooks de la tabla users
        await queryRunner.query(`
            ALTER TABLE "users" 
            DROP COLUMN "quickbooksCompanyId",
            DROP COLUMN "quickbooksAccessToken",
            DROP COLUMN "quickbooksRefreshToken"
        `);
    }

}
