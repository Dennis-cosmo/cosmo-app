import { MigrationInterface, QueryRunner } from "typeorm";

export class CleanUserEntityAndImproveRelations1753068218850 implements MigrationInterface {
    name = 'CleanUserEntityAndImproveRelations1753068218850'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "companyLegalName"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "taxId"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "companySize"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "industry"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "website"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "country"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "sustainabilityLevel"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "sustainabilityGoals"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "certifications"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "sustainabilityBudgetRange"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "sustainabilityNotes"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "operatingCountries"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "representativeName"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "representativePosition"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "structuredProducts"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "regulatoryLicense"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "investmentType"`);
        await queryRunner.query(`DROP TYPE "public"."users_investmenttype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "legalEntityRegistration"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ultimateBeneficiaryOwner"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "esgCertificationPath"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "organizationName"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "organizationName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "esgCertificationPath" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "ultimateBeneficiaryOwner" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "legalEntityRegistration" character varying`);
        await queryRunner.query(`CREATE TYPE "public"."users_investmenttype_enum" AS ENUM('Sostenible', 'Transición')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "investmentType" "public"."users_investmenttype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "regulatoryLicense" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "structuredProducts" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "representativePosition" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "representativeName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "operatingCountries" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "sustainabilityNotes" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "sustainabilityBudgetRange" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "certifications" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "sustainabilityGoals" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "sustainabilityLevel" character varying DEFAULT 'beginner'`);
        await queryRunner.query(`ALTER TABLE "users" ADD "country" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "website" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "industry" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "companySize" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "taxId" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "companyLegalName" character varying`);
    }

}
