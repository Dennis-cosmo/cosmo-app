import { MigrationInterface, QueryRunner } from "typeorm";

export class CleanOrganizationEntity1753069199149 implements MigrationInterface {
    name = 'CleanOrganizationEntity1753069199149'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "website"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "certifications"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "legalName"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "taxId"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "companySize"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "sustainabilityLevel"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "sustainabilityGoals"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "sustainabilityBudgetRange"`);
        await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "sustainabilityNotes"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "organizations" ADD "sustainabilityNotes" text`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "sustainabilityBudgetRange" character varying`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "sustainabilityGoals" text`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "sustainabilityLevel" character varying`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "companySize" character varying`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "taxId" character varying`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "legalName" character varying`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "certifications" text`);
        await queryRunner.query(`ALTER TABLE "organizations" ADD "website" character varying`);
    }

}
