import { MigrationInterface, QueryRunner } from "typeorm";

export class FixOrganizationTaxonomyColumnNames1753518335695 implements MigrationInterface {
    name = 'FixOrganizationTaxonomyColumnNames1753518335695'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // No necesitamos hacer nada en up porque las columnas ya existen con los nombres correctos
        // Solo necesitamos asegurarnos de que TypeORM las mapee correctamente
        console.log('Migration FixOrganizationTaxonomyColumnNames: No changes needed in up()');
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // No necesitamos hacer nada en down
        console.log('Migration FixOrganizationTaxonomyColumnNames: No changes needed in down()');
    }
}
