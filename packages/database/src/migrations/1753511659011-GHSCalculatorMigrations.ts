import { MigrationInterface, QueryRunner } from "typeorm";

export class GHSCalculatorMigrations1753511659011 implements MigrationInterface {
    name = 'GHSCalculatorMigrations1753511659011'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Agregar campos para taxonomías multi-país en company_profiles
        await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "taxonomy_data" JSONB,
            ADD COLUMN "multi_country_taxonomies" JSONB,
            ADD COLUMN "primary_taxonomy_country" VARCHAR(2) DEFAULT 'EU'
        `);

        // 2. Agregar campos para taxonomías multi-país en sustainability_analysis_results
        await queryRunner.query(`
            ALTER TABLE "sustainability_analysis_results" 
            ADD COLUMN "taxonomy_country" VARCHAR(2) DEFAULT 'EU',
            ADD COLUMN "taxonomy_source" VARCHAR(50) DEFAULT 'eu-taxonomy',
            ADD COLUMN "multi_country_analysis" JSONB
        `);

        // 3. Agregar campos para taxonomías multi-país en organization_taxonomies
        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            ADD COLUMN "primary_country" VARCHAR(2) DEFAULT 'EU',
            ADD COLUMN "taxonomy_versions" JSONB,
            ADD COLUMN "cross_country_mapping" JSONB
        `);

        // 4. Crear índices para mejorar el rendimiento de consultas multi-país
        await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_primary_taxonomy_country" 
            ON "company_profiles" ("primary_taxonomy_country")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_sustainability_analysis_taxonomy_country" 
            ON "sustainability_analysis_results" ("taxonomy_country")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_organization_taxonomies_primary_country" 
            ON "organization_taxonomies" ("primary_country")
        `);

        // 5. Migrar datos existentes de EU Taxonomy a la nueva estructura
        await queryRunner.query(`
            UPDATE "company_profiles" 
            SET "taxonomy_data" = jsonb_build_object(
                'eu', jsonb_build_object(
                    'sectorIds', "euTaxonomySectorIds",
                    'sectorNames', "euTaxonomySectorNames",
                    'activities', "euTaxonomyActivities",
                    'alignmentPercentage', "taxonomyAlignmentPercentage"
                )
            ),
            "multi_country_taxonomies" = jsonb_build_object(
                'EU', jsonb_build_object(
                    'sectors', "euTaxonomySectorIds",
                    'activities', "euTaxonomyActivities",
                    'alignment', "taxonomyAlignmentPercentage"
                )
            )
            WHERE "euTaxonomySectorIds" IS NOT NULL 
            OR "euTaxonomySectorNames" IS NOT NULL 
            OR "euTaxonomyActivities" IS NOT NULL
        `);

        // 6. Migrar datos de análisis de sostenibilidad
        await queryRunner.query(`
            UPDATE "sustainability_analysis_results" 
            SET "multi_country_analysis" = jsonb_build_object(
                'EU', jsonb_build_object(
                    'activitiesAnalysis', "activities_analysis",
                    'overallSustainabilityScore', "overall_sustainability_score"
                )
            )
            WHERE "activities_analysis" IS NOT NULL
        `);

        // 7. Migrar datos de taxonomías de organización
        await queryRunner.query(`
            UPDATE "organization_taxonomies" 
            SET "taxonomy_versions" = jsonb_build_object(
                'EU', jsonb_build_object(
                    'version', '1.0',
                    'lastUpdated', NOW()
                )
            ),
            "cross_country_mapping" = jsonb_build_object(
                'EU', jsonb_build_object(
                    'sectors', "sectors",
                    'activities', "activities"
                )
            )
            WHERE "source" = 'EU'
        `);

        // 8. Agregar comentarios para documentar los nuevos campos
        await queryRunner.query(`
            COMMENT ON COLUMN "company_profiles"."taxonomy_data" IS 'Datos de taxonomías por país en formato JSONB';
            COMMENT ON COLUMN "company_profiles"."multi_country_taxonomies" IS 'Configuración de taxonomías multi-país';
            COMMENT ON COLUMN "company_profiles"."primary_taxonomy_country" IS 'País principal para análisis de taxonomía';
            COMMENT ON COLUMN "sustainability_analysis_results"."taxonomy_country" IS 'País de la taxonomía utilizada en el análisis';
            COMMENT ON COLUMN "sustainability_analysis_results"."taxonomy_source" IS 'Fuente de la taxonomía (eu-taxonomy, co-taxonomy, etc.)';
            COMMENT ON COLUMN "sustainability_analysis_results"."multi_country_analysis" IS 'Análisis de sostenibilidad por país';
            COMMENT ON COLUMN "organization_taxonomies"."primary_country" IS 'País principal de la organización';
            COMMENT ON COLUMN "organization_taxonomies"."taxonomy_versions" IS 'Versiones de taxonomías por país';
            COMMENT ON COLUMN "organization_taxonomies"."cross_country_mapping" IS 'Mapeo de taxonomías entre países';
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Revertir los cambios en orden inverso
        
        // 1. Eliminar comentarios
        await queryRunner.query(`
            COMMENT ON COLUMN "company_profiles"."taxonomy_data" IS NULL;
            COMMENT ON COLUMN "company_profiles"."multi_country_taxonomies" IS NULL;
            COMMENT ON COLUMN "company_profiles"."primary_taxonomy_country" IS NULL;
            COMMENT ON COLUMN "sustainability_analysis_results"."taxonomy_country" IS NULL;
            COMMENT ON COLUMN "sustainability_analysis_results"."taxonomy_source" IS NULL;
            COMMENT ON COLUMN "sustainability_analysis_results"."multi_country_analysis" IS NULL;
            COMMENT ON COLUMN "organization_taxonomies"."primary_country" IS NULL;
            COMMENT ON COLUMN "organization_taxonomies"."taxonomy_versions" IS NULL;
            COMMENT ON COLUMN "organization_taxonomies"."cross_country_mapping" IS NULL;
        `);

        // 2. Eliminar índices
        await queryRunner.query(`DROP INDEX "IDX_company_profiles_primary_taxonomy_country"`);
        await queryRunner.query(`DROP INDEX "IDX_sustainability_analysis_taxonomy_country"`);
        await queryRunner.query(`DROP INDEX "IDX_organization_taxonomies_primary_country"`);

        // 3. Eliminar columnas de sustainability_analysis_results
        await queryRunner.query(`
            ALTER TABLE "sustainability_analysis_results" 
            DROP COLUMN "taxonomy_country",
            DROP COLUMN "taxonomy_source",
            DROP COLUMN "multi_country_analysis"
        `);

        // 4. Eliminar columnas de organization_taxonomies
        await queryRunner.query(`
            ALTER TABLE "organization_taxonomies" 
            DROP COLUMN "primary_country",
            DROP COLUMN "taxonomy_versions",
            DROP COLUMN "cross_country_mapping"
        `);

        // 5. Eliminar columnas de company_profiles
        await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            DROP COLUMN "taxonomy_data",
            DROP COLUMN "multi_country_taxonomies",
            DROP COLUMN "primary_taxonomy_country"
        `);
    }
}
