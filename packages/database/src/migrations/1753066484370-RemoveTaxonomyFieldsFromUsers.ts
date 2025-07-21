import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveTaxonomyFieldsFromUsers1753066484370 implements MigrationInterface {
    name = 'RemoveTaxonomyFieldsFromUsers1753066484370'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "taxonomyType"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "euTaxonomySectorIds"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "euTaxonomySectorNames"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "euTaxonomyActivities"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "euTaxonomyActivities" json`);
        await queryRunner.query(`ALTER TABLE "users" ADD "euTaxonomySectorNames" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "euTaxonomySectorIds" text`);
        await queryRunner.query(`ALTER TABLE "users" ADD "taxonomyType" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "address" character varying`);
    }

}
