import { MigrationInterface, QueryRunner } from "typeorm";

export class UnifySectorsInOrganizationTaxonomy1753079666575 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Agregar la nueva columna sectors como JSONB
        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            ADD COLUMN "sectors" JSONB
        `);

        // 2. Migrar datos existentes de sectorIds y sectorNames a la nueva columna sectors
        // Como las columnas son text, necesitamos parsearlas como JSON si contienen arrays
        await queryRunner.query(`
            UPDATE "organization_taxonomies" 
            SET "sectors" = (
                SELECT json_agg(
                    json_build_object(
                        'id', sector_id,
                        'name', sector_name,
                        'description', NULL,
                        'code', NULL
                    )
                )
                FROM (
                    SELECT 
                        (json_array_elements_text("sectorIds"::json))::integer as sector_id,
                        json_array_elements_text("sectorNames"::json) as sector_name
                ) AS sector_data
                WHERE sector_id IS NOT NULL
            )
            WHERE "sectorIds" IS NOT NULL 
            AND "sectorIds" != ''
            AND "sectorIds" != 'null'
            AND "sectorIds" != '[]'
        `);

        // 3. Eliminar las columnas antiguas
        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            DROP COLUMN "sectorIds"
        `);

        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            DROP COLUMN "sectorNames"
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 1. Recrear las columnas antiguas como text
        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            ADD COLUMN "sectorIds" text
        `);

        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            ADD COLUMN "sectorNames" text
        `);

        // 2. Migrar datos de vuelta de sectors a las columnas separadas
        await queryRunner.query(`
            UPDATE "organization_taxonomies" 
            SET 
                "sectorIds" = (
                    SELECT json_agg((sector->>'id')::integer)::text
                    FROM json_array_elements("sectors") AS sector
                ),
                "sectorNames" = (
                    SELECT json_agg(sector->>'name')::text
                    FROM json_array_elements("sectors") AS sector
                )
            WHERE "sectors" IS NOT NULL
        `);

        // 3. Eliminar la nueva columna
        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            DROP COLUMN "sectors"
        `);
    }

}
