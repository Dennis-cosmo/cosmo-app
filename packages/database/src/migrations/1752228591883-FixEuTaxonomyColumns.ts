import { MigrationInterface, QueryRunner } from "typeorm";

export class FixEuTaxonomyColumns1752228591883 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar si las columnas antiguas existen y las nuevas no
    const hasOldSectorIdColumn = await queryRunner.hasColumn(
      "users",
      "euTaxonomySectorId"
    );
    const hasOldSectorNameColumn = await queryRunner.hasColumn(
      "users",
      "euTaxonomySectorName"
    );
    const hasNewSectorIdsColumn = await queryRunner.hasColumn(
      "users",
      "euTaxonomySectorIds"
    );
    const hasNewSectorNamesColumn = await queryRunner.hasColumn(
      "users",
      "euTaxonomySectorNames"
    );

    // Si tenemos las columnas viejas pero no las nuevas, hacer la migración
    if (hasOldSectorIdColumn && !hasNewSectorIdsColumn) {
      console.log("🔄 Migrating euTaxonomySectorId to euTaxonomySectorIds...");

      // Agregar la nueva columna para IDs (array)
      await queryRunner.query(`
                ALTER TABLE "users" 
                ADD COLUMN "euTaxonomySectorIds" text
            `);

      // Migrar datos existentes (convertir single ID a array)
      await queryRunner.query(`
                UPDATE "users" 
                SET "euTaxonomySectorIds" = CASE 
                    WHEN "euTaxonomySectorId" IS NOT NULL 
                    THEN "euTaxonomySectorId"::text 
                    ELSE NULL 
                END
                WHERE "euTaxonomySectorId" IS NOT NULL
            `);

      // Eliminar la columna vieja
      await queryRunner.query(`
                ALTER TABLE "users" 
                DROP COLUMN "euTaxonomySectorId"
            `);
    }

    if (hasOldSectorNameColumn && !hasNewSectorNamesColumn) {
      console.log(
        "🔄 Migrating euTaxonomySectorName to euTaxonomySectorNames..."
      );

      // Agregar la nueva columna para nombres (array)
      await queryRunner.query(`
                ALTER TABLE "users" 
                ADD COLUMN "euTaxonomySectorNames" text
            `);

      // Migrar datos existentes (convertir single name a array)
      await queryRunner.query(`
                UPDATE "users" 
                SET "euTaxonomySectorNames" = CASE 
                    WHEN "euTaxonomySectorName" IS NOT NULL 
                    THEN "euTaxonomySectorName"
                    ELSE NULL 
                END
                WHERE "euTaxonomySectorName" IS NOT NULL
            `);

      // Eliminar la columna vieja
      await queryRunner.query(`
                ALTER TABLE "users" 
                DROP COLUMN "euTaxonomySectorName"
            `);
    }

    console.log("✅ EU Taxonomy columns migration completed");
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revertir cambios: volver a columnas singulares
    const hasNewSectorIdsColumn = await queryRunner.hasColumn(
      "users",
      "euTaxonomySectorIds"
    );
    const hasNewSectorNamesColumn = await queryRunner.hasColumn(
      "users",
      "euTaxonomySectorNames"
    );

    if (hasNewSectorIdsColumn) {
      // Recrear columna singular para IDs
      await queryRunner.query(`
                ALTER TABLE "users" 
                ADD COLUMN "euTaxonomySectorId" integer
            `);

      // Migrar primer valor del array de vuelta
      await queryRunner.query(`
                UPDATE "users" 
                SET "euTaxonomySectorId" = CASE 
                    WHEN "euTaxonomySectorIds" IS NOT NULL AND "euTaxonomySectorIds" != '' 
                    THEN split_part("euTaxonomySectorIds", ',', 1)::integer
                    ELSE NULL 
                END
                WHERE "euTaxonomySectorIds" IS NOT NULL
            `);

      await queryRunner.query(`
                ALTER TABLE "users" 
                DROP COLUMN "euTaxonomySectorIds"
            `);
    }

    if (hasNewSectorNamesColumn) {
      // Recrear columna singular para nombres
      await queryRunner.query(`
                ALTER TABLE "users" 
                ADD COLUMN "euTaxonomySectorName" character varying
            `);

      // Migrar primer valor del array de vuelta
      await queryRunner.query(`
                UPDATE "users" 
                SET "euTaxonomySectorName" = CASE 
                    WHEN "euTaxonomySectorNames" IS NOT NULL AND "euTaxonomySectorNames" != '' 
                    THEN split_part("euTaxonomySectorNames", ',', 1)
                    ELSE NULL 
                END
                WHERE "euTaxonomySectorNames" IS NOT NULL
            `);

      await queryRunner.query(`
                ALTER TABLE "users" 
                DROP COLUMN "euTaxonomySectorNames"
            `);
    }
  }
}
