import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsActiveToOrganizationTaxonomies1753056582896 implements MigrationInterface {
    name = 'AddIsActiveToOrganizationTaxonomies1753056582896'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "organization_taxonomies" ADD "isActive" boolean NOT NULL DEFAULT true`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "organization_taxonomies" DROP COLUMN "isActive"`);
    }

}
