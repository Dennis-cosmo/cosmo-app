import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsActiveColumn1752229666239 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Agregar columna isActive a la tabla users con valor por defecto true
        await queryRunner.query(`
            ALTER TABLE "users" 
            ADD COLUMN "isActive" boolean NOT NULL DEFAULT true
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remover columna isActive de la tabla users
        await queryRunner.query(`
            ALTER TABLE "users" 
            DROP COLUMN "isActive"
        `);
    }

}
