import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTaxonomyTables1750390981099 implements MigrationInterface {
    name = 'CreateTaxonomyTables1750390981099'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "taxonomy_activity" ("id" integer NOT NULL, "name" character varying NOT NULL, "description" character varying, "sectorId" integer NOT NULL, "naceCodes" text, CONSTRAINT "PK_e227776ef4566f0a3d5133a686b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "taxonomy_sector" ("id" integer NOT NULL, "name" character varying NOT NULL, "originalName" character varying, CONSTRAINT "PK_bb7da0e85dbe595e6ff0f37853f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "taxonomy_activity" ADD CONSTRAINT "FK_4902531d27bd3a809b6cde55c42" FOREIGN KEY ("sectorId") REFERENCES "taxonomy_sector"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "taxonomy_activity" DROP CONSTRAINT "FK_4902531d27bd3a809b6cde55c42"`);
        await queryRunner.query(`DROP TABLE "taxonomy_sector"`);
        await queryRunner.query(`DROP TABLE "taxonomy_activity"`);
    }

}
