import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateLeadsOrganizationName1750404571495
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if company_lead table exists, if not create it first
    const tableExists = await queryRunner.hasTable("company_lead");

    if (!tableExists) {
      // Create the table with organizationName field
      await queryRunner.query(`
                CREATE TABLE "company_lead" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "organizationName" character varying NOT NULL,
                    "contactEmail" character varying NOT NULL,
                    "contactName" character varying NOT NULL,
                    "message" character varying,
                    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                    CONSTRAINT "PK_company_lead_id" PRIMARY KEY ("id")
                )
            `);
    } else {
      // If table exists, check if companyName column exists and rename it
      const hasCompanyName = await queryRunner.hasColumn(
        "company_lead",
        "companyName"
      );
      if (hasCompanyName) {
        await queryRunner.renameColumn(
          "company_lead",
          "companyName",
          "organizationName"
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if table exists and has organizationName column
    const tableExists = await queryRunner.hasTable("company_lead");
    if (tableExists) {
      const hasOrganizationName = await queryRunner.hasColumn(
        "company_lead",
        "organizationName"
      );
      if (hasOrganizationName) {
        // Rename organizationName column back to companyName
        await queryRunner.renameColumn(
          "company_lead",
          "organizationName",
          "companyName"
        );
      }
    }
  }
}
