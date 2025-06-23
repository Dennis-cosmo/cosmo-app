import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRegistrationTypes1750388425548 implements MigrationInterface {
    name = 'AddRegistrationTypes1750388425548'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."users_registrationtype_enum" AS ENUM('company', 'bank', 'investment')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "registrationType" "public"."users_registrationtype_enum" NOT NULL DEFAULT 'company'`);
        await queryRunner.query(`ALTER TABLE "users" ADD "operatingCountries" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "representativeName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "bankName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "representativePosition" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "structuredProducts" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "regulatoryLicense" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "fundName" character varying`);
        await queryRunner.query(`CREATE TYPE "public"."users_investmenttype_enum" AS ENUM('Sostenible', 'Transición')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "investmentType" "public"."users_investmenttype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "legalEntityRegistration" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "ultimateBeneficiaryOwner" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "esgCertificationPath" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "esgCertificationPath"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "ultimateBeneficiaryOwner"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "legalEntityRegistration"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "investmentType"`);
        await queryRunner.query(`DROP TYPE "public"."users_investmenttype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "fundName"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "regulatoryLicense"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "structuredProducts"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "representativePosition"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "bankName"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "representativeName"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "operatingCountries"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "registrationType"`);
        await queryRunner.query(`DROP TYPE "public"."users_registrationtype_enum"`);
    }

}
