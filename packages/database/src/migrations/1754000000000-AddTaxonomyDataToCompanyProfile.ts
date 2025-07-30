import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTaxonomyDataToCompanyProfile1754000000000
  implements MigrationInterface
{
  name = "AddTaxonomyDataToCompanyProfile1754000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar si las columnas ya existen antes de crearlas
    const table = await queryRunner.getTable("company_profiles");
    
    // Agregar columna taxonomyData si no existe
    if (!table?.findColumnByName("taxonomyData")) {
      await queryRunner.query(`
        ALTER TABLE "company_profiles" 
        ADD COLUMN "taxonomyData" jsonb
      `);
    }

    // Agregar columna multiCountryTaxonomies si no existe
    if (!table?.findColumnByName("multiCountryTaxonomies")) {
      await queryRunner.query(`
        ALTER TABLE "company_profiles" 
        ADD COLUMN "multiCountryTaxonomies" jsonb
      `);
    }

    // Agregar columna primaryTaxonomyCountry si no existe
    if (!table?.findColumnByName("primaryTaxonomyCountry")) {
      await queryRunner.query(`
        ALTER TABLE "company_profiles" 
        ADD COLUMN "primaryTaxonomyCountry" character varying(2) DEFAULT 'EU'
      `);
    }

    // Crear índices solo si no existen
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_company_profiles_taxonomy_data" 
      ON "company_profiles" USING GIN ("taxonomyData")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_company_profiles_multi_country_taxonomies" 
      ON "company_profiles" USING GIN ("multiCountryTaxonomies")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_company_profiles_primary_taxonomy_country" 
      ON "company_profiles" ("primaryTaxonomyCountry")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar índices
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_company_profiles_primary_taxonomy_country"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_company_profiles_multi_country_taxonomies"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_company_profiles_taxonomy_data"
    `);

    // Eliminar columnas
    await queryRunner.query(`
      ALTER TABLE "company_profiles" 
      DROP COLUMN IF EXISTS "primaryTaxonomyCountry"
    `);

    await queryRunner.query(`
      ALTER TABLE "company_profiles" 
      DROP COLUMN IF EXISTS "multiCountryTaxonomies"
    `);

    await queryRunner.query(`
      ALTER TABLE "company_profiles" 
      DROP COLUMN IF EXISTS "taxonomyData"
    `);
  }
} 