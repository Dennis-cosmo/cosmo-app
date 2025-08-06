import { MigrationInterface, QueryRunner } from "typeorm";

export class AddESGFieldsAsColumns1754442632305 implements MigrationInterface {
  name = "AddESGFieldsAsColumns1754442632305";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===

    // Biodiversity
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "biodiversity_sensitive_areas" decimal(10,2)
        `);

    // Pollution
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "emissions_to_water" decimal(10,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "hazardous_waste_ratio" decimal(5,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "emissions_of_air_pollutants" decimal(10,2)
        `);

    // Circular Economy
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "proportion_recycled_materials" decimal(5,2)
        `);

    // === CAMPOS SOCIALES (SOCIAL) ===

    // Occupational Health & Safety
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "work_related_accidents" integer
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "days_lost_to_injuries" integer
        `);

    // Diversity, Equity & Inclusion
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "diverse_supplier_spending" decimal(15,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "incidents_of_discrimination" integer
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "gender_pay_gap" decimal(5,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "women_in_executive_level" decimal(5,2)
        `);

    // Just Transition
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "employees_in_reskilling" integer
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "investments_in_repurposing" decimal(15,2)
        `);

    // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===

    // Business Ethics
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "earnings_in_non_cooperative_tax_jurisdictions" decimal(5,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "collective_bargaining_agreements" boolean DEFAULT false
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "grievance_handling_mechanism" boolean DEFAULT false
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "whistleblower_protection" boolean DEFAULT false
        `);

    // Value Chain
    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "supplier_code_of_conduct" boolean DEFAULT false
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "investments_violating_oecd_guidelines" decimal(5,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "investments_without_accident_prevention" decimal(5,2)
        `);

    // === CAMPOS ESG GENERALES ===

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "overall_esg_score" decimal(5,2)
        `);

    await queryRunner.query(`
            ALTER TABLE "company_profiles" 
            ADD COLUMN "last_esg_assessment" timestamp
        `);

    // === CREAR ÍNDICES PARA OPTIMIZACIÓN ===

    // Índices para campos ambientales
    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_emissions_to_water" 
            ON "company_profiles" ("emissions_to_water")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_hazardous_waste_ratio" 
            ON "company_profiles" ("hazardous_waste_ratio")
        `);

    // Índices para campos sociales
    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_work_related_accidents" 
            ON "company_profiles" ("work_related_accidents")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_gender_pay_gap" 
            ON "company_profiles" ("gender_pay_gap")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_women_in_executive_level" 
            ON "company_profiles" ("women_in_executive_level")
        `);

    // Índices para campos de gobierno corporativo
    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_collective_bargaining_agreements" 
            ON "company_profiles" ("collective_bargaining_agreements")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_whistleblower_protection" 
            ON "company_profiles" ("whistleblower_protection")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_supplier_code_of_conduct" 
            ON "company_profiles" ("supplier_code_of_conduct")
        `);

    // Índice para puntuación ESG general
    await queryRunner.query(`
            CREATE INDEX "IDX_company_profiles_overall_esg_score" 
            ON "company_profiles" ("overall_esg_score")
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // === ELIMINAR ÍNDICES ===
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_overall_esg_score"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_supplier_code_of_conduct"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_whistleblower_protection"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_collective_bargaining_agreements"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_women_in_executive_level"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_gender_pay_gap"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_work_related_accidents"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_hazardous_waste_ratio"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_company_profiles_emissions_to_water"`
    );

    // === ELIMINAR CAMPOS ESG GENERALES ===
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "last_esg_assessment"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "overall_esg_score"`
    );

    // === ELIMINAR CAMPOS DE GOBIERNO CORPORATIVO ===
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "investments_without_accident_prevention"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "investments_violating_oecd_guidelines"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "supplier_code_of_conduct"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "whistleblower_protection"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "grievance_handling_mechanism"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "collective_bargaining_agreements"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "earnings_in_non_cooperative_tax_jurisdictions"`
    );

    // === ELIMINAR CAMPOS SOCIALES ===
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "investments_in_repurposing"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "employees_in_reskilling"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "women_in_executive_level"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "gender_pay_gap"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "incidents_of_discrimination"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "diverse_supplier_spending"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "days_lost_to_injuries"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "work_related_accidents"`
    );

    // === ELIMINAR CAMPOS AMBIENTALES ===
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "proportion_recycled_materials"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "emissions_of_air_pollutants"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "hazardous_waste_ratio"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "emissions_to_water"`
    );
    await queryRunner.query(
      `ALTER TABLE "company_profiles" DROP COLUMN IF EXISTS "biodiversity_sensitive_areas"`
    );
  }
}
