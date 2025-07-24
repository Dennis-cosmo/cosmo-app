import { MigrationInterface, QueryRunner } from "typeorm";

export class CompleteOrganizationSetup1751234567894 implements MigrationInterface {
    name = 'CompleteOrganizationSetup1751234567894'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Verificar si las tablas ya existen
        const organizationsTable = await queryRunner.getTable("organizations");
        const organizationTaxonomiesTable = await queryRunner.getTable("organization_taxonomies");
        
        // Solo crear la tabla organizations si no existe
        if (!organizationsTable) {
            await queryRunner.query(`
                CREATE TABLE "organizations" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "name" character varying NOT NULL,
                    "legal_name" character varying,
                    "tax_id" character varying,
                    "country" character varying,
                    "industry" character varying,
                    "size" character varying,
                    "website" character varying,
                    "description" text,
                    "contact_email" character varying,
                    "contact_phone" character varying,
                    "contact_person" character varying,
                    "contact_position" character varying,
                    "sustainability_level" character varying DEFAULT 'beginner',
                    "sustainability_goals" text,
                    "certifications" text,
                    "sustainability_budget_range" character varying,
                    "sustainability_notes" text,
                    "operating_countries" text,
                    "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                    "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                    CONSTRAINT "PK_organizations" PRIMARY KEY ("id")
                )
            `);
        }
        
        // Solo crear la tabla organization_taxonomies si no existe
        if (!organizationTaxonomiesTable) {
            // Crear el tipo enum primero
            await queryRunner.query(`
                CREATE TYPE "taxonomy_source_enum" AS ENUM('EU', 'CO', 'CR', 'PA')
            `);
            
            await queryRunner.query(`
                CREATE TABLE "organization_taxonomies" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "organization_id" uuid NOT NULL,
                    "source" "taxonomy_source_enum" NOT NULL,
                    "sector_ids" integer array,
                    "sector_names" character varying array,
                    "activities" jsonb,
                    "alignment_percentage" decimal(5,2),
                    "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                    "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                    CONSTRAINT "PK_organization_taxonomies" PRIMARY KEY ("id")
                )
            `);
            
            // Agregar foreign key para organization_taxonomies
            await queryRunner.query(`
                ALTER TABLE "organization_taxonomies" 
                ADD CONSTRAINT "FK_organization_taxonomies_organization" 
                FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") 
                ON DELETE CASCADE ON UPDATE NO ACTION
            `);
        }
        
        // Verificar si las columnas organization_id existen en users y company_profiles
        const usersTable = await queryRunner.getTable("users");
        const companyProfilesTable = await queryRunner.getTable("company_profiles");
        
        // Agregar columna organization_id a users si no existe
        if (usersTable && !usersTable.findColumnByName("organization_id")) {
            await queryRunner.query(`ALTER TABLE "users" ADD "organization_id" uuid`);
            await queryRunner.query(`
                ALTER TABLE "users" 
                ADD CONSTRAINT "FK_users_organization" 
                FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") 
                ON DELETE SET NULL ON UPDATE NO ACTION
            `);
        }
        
        // Agregar columna organization_id a company_profiles si no existe
        if (companyProfilesTable && !companyProfilesTable.findColumnByName("organization_id")) {
            await queryRunner.query(`ALTER TABLE "company_profiles" ADD "organization_id" uuid`);
            await queryRunner.query(`
                ALTER TABLE "company_profiles" 
                ADD CONSTRAINT "FK_company_profiles_organization" 
                FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") 
                ON DELETE SET NULL ON UPDATE NO ACTION
            `);
        }
        
        // Crear índices solo si no existen
        try {
            await queryRunner.query(`CREATE INDEX "IDX_organizations_country" ON "organizations" ("country")`);
        } catch (error) {
            // El índice ya existe, continuar
        }
        
        try {
            await queryRunner.query(`CREATE INDEX "IDX_organizations_industry" ON "organizations" ("industry")`);
        } catch (error) {
            // El índice ya existe, continuar
        }
        
        try {
            await queryRunner.query(`CREATE INDEX "IDX_organization_taxonomies_source" ON "organization_taxonomies" ("source")`);
        } catch (error) {
            // El índice ya existe, continuar
        }
        
        try {
            await queryRunner.query(`CREATE INDEX "IDX_organization_taxonomies_organization" ON "organization_taxonomies" ("organization_id")`);
        } catch (error) {
            // El índice ya existe, continuar
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar índices
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_organization_taxonomies_organization"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_organization_taxonomies_source"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_organizations_industry"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_organizations_country"`);

        // Eliminar foreign keys
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_organization"`);
        await queryRunner.query(`ALTER TABLE "company_profiles" DROP CONSTRAINT IF EXISTS "FK_company_profiles_organization"`);
        await queryRunner.query(`ALTER TABLE "organization_taxonomies" DROP CONSTRAINT IF EXISTS "FK_organization_taxonomies_organization"`);

        // Eliminar columnas organization_id
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN IF EXISTS "organization_id"`);
        await queryRunner.query(`ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "organization_id"`);

        // Eliminar tablas
        await queryRunner.query(`DROP TABLE IF EXISTS "organization_taxonomies"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "organizations"`);
        
        // Eliminar el tipo enum
        await queryRunner.query(`DROP TYPE IF EXISTS "taxonomy_source_enum"`);
    }
} 