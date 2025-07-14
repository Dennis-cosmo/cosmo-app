import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateCompanyProfilesAndInteractions1751234567890
  implements MigrationInterface
{
  name = "CreateCompanyProfilesAndInteractions1751234567890";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear enums
    await queryRunner.query(`
      CREATE TYPE "public"."company_profiles_visibilitystatus_enum" AS ENUM('private', 'visible', 'pending_approval')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."company_profiles_sustainabilitymaturitylevel_enum" AS ENUM('beginner', 'developing', 'intermediate', 'advanced', 'leader')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."investor_interactions_interactiontype_enum" AS ENUM('view', 'inquiry', 'follow', 'contact_request')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."investor_interactions_inquirystatus_enum" AS ENUM('pending', 'responded', 'closed')
    `);

    // Crear tabla company_profiles
    await queryRunner.query(`
      CREATE TABLE "company_profiles" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "visibilityStatus" "public"."company_profiles_visibilitystatus_enum" NOT NULL DEFAULT 'private',
        "companyName" character varying NOT NULL,
        "companyLegalName" character varying,
        "taxId" character varying,
        "industry" character varying,
        "companySize" character varying,
        "website" character varying,
        "country" character varying,
        "address" character varying,
        "description" text,
        "contactEmail" character varying,
        "contactPhone" character varying,
        "contactPerson" character varying,
        "contactPosition" character varying,
        "sustainabilityMaturityLevel" "public"."company_profiles_sustainabilitymaturitylevel_enum" NOT NULL DEFAULT 'beginner',
        "overallSustainabilityScore" decimal(5,2),
        "totalGreenInvestment" decimal(15,2),
        "annualRevenue" decimal(15,2),
        "carbonFootprint" decimal(10,2),
        "energyConsumption" decimal(10,2),
        "waterConsumption" decimal(10,2),
        "wasteReductionPercentage" decimal(5,2),
        "renewableEnergyPercentage" decimal(5,2),
        "certifications" text,
        "sustainabilityGoals" text,
        "sustainabilityBudgetRange" character varying,
        "sustainabilityNotes" text,
        "euTaxonomySectorIds" text,
        "euTaxonomySectorNames" text,
        "euTaxonomyActivities" jsonb,
        "taxonomyAlignmentPercentage" decimal(5,2),
        "latest_analysis_id" character varying,
        "latest_analysis_date" TIMESTAMP,
        "totalAnalysesCompleted" integer,
        "revenueRange" character varying,
        "fundingStage" character varying,
        "investmentNeed" character varying,
        "investmentPurpose" text,
        "profile_completion_percentage" decimal(5,2),
        "last_updated_by_user" TIMESTAMP,
        "approval_requested_at" TIMESTAMP,
        "approved_at" TIMESTAMP,
        "views_count" integer NOT NULL DEFAULT 0,
        "inquiries_count" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_company_profiles" PRIMARY KEY ("id"),
        CONSTRAINT "FK_company_profiles_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Crear tabla investor_interactions
    await queryRunner.query(`
      CREATE TABLE "investor_interactions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "investor_id" uuid NOT NULL,
        "company_profile_id" uuid NOT NULL,
        "interactionType" "public"."investor_interactions_interactiontype_enum" NOT NULL,
        "subject" character varying,
        "message" text,
        "inquiryStatus" "public"."investor_interactions_inquirystatus_enum",
        "response" text,
        "responded_at" TIMESTAMP,
        "metadata" jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_investor_interactions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_investor_interactions_investor" FOREIGN KEY ("investor_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_investor_interactions_company_profile" FOREIGN KEY ("company_profile_id") REFERENCES "company_profiles"("id") ON DELETE CASCADE
      )
    `);

    // Crear índices
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_user_id" ON "company_profiles" ("user_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_visibility_status" ON "company_profiles" ("visibilityStatus")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_company_profiles_latest_analysis_date" ON "company_profiles" ("latest_analysis_date")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_investor_interactions_investor_id" ON "investor_interactions" ("investor_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_investor_interactions_company_profile_id" ON "investor_interactions" ("company_profile_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_investor_interactions_interaction_type" ON "investor_interactions" ("interactionType")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar índices
    await queryRunner.query(
      `DROP INDEX "public"."IDX_investor_interactions_interaction_type"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_investor_interactions_company_profile_id"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_investor_interactions_investor_id"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_company_profiles_latest_analysis_date"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_company_profiles_visibility_status"`
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_company_profiles_user_id"`
    );

    // Eliminar tablas
    await queryRunner.query(`DROP TABLE "investor_interactions"`);
    await queryRunner.query(`DROP TABLE "company_profiles"`);

    // Eliminar enums
    await queryRunner.query(
      `DROP TYPE "public"."investor_interactions_inquirystatus_enum"`
    );
    await queryRunner.query(
      `DROP TYPE "public"."investor_interactions_interactiontype_enum"`
    );
    await queryRunner.query(
      `DROP TYPE "public"."company_profiles_sustainabilitymaturitylevel_enum"`
    );
    await queryRunner.query(
      `DROP TYPE "public"."company_profiles_visibilitystatus_enum"`
    );
  }
}
