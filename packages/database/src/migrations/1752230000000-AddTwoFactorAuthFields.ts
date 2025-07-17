import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTwoFactorAuthFields1752230000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Agregar campos de 2FA a la tabla users
    await queryRunner.query(`
            ALTER TABLE "users" 
            ADD COLUMN "twoFactorSecret" character varying,
            ADD COLUMN "twoFactorEnabled" boolean NOT NULL DEFAULT false,
            ADD COLUMN "twoFactorVerified" boolean NOT NULL DEFAULT false,
            ADD COLUMN "twoFactorBackupCodes" text
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover campos de 2FA de la tabla users
    await queryRunner.query(`
            ALTER TABLE "users" 
            DROP COLUMN "twoFactorSecret",
            DROP COLUMN "twoFactorEnabled",
            DROP COLUMN "twoFactorVerified",
            DROP COLUMN "twoFactorBackupCodes"
        `);
  }
}
