import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateGhgTables1753519756063 implements MigrationInterface {
    name = 'CreateGhgTables1753519756063'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Crear tabla ghg_emission_factors
        await queryRunner.query(`
            CREATE TABLE "ghg_emission_factors" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "description" text,
                "scope" character varying NOT NULL,
                "category" character varying NOT NULL,
                "fuelType" character varying,
                "subCategory" character varying,
                "co2Factor" numeric(15,6) NOT NULL,
                "ch4Factor" numeric(15,6) NOT NULL DEFAULT '0',
                "n2oFactor" numeric(15,6) NOT NULL DEFAULT '0',
                "co2eTotal" numeric(15,6) NOT NULL,
                "unit" character varying NOT NULL,
                "unitDescription" character varying,
                "country" character varying,
                "region" character varying,
                "dataSource" character varying NOT NULL,
                "sourceReference" character varying,
                "sourceUrl" character varying,
                "year" integer NOT NULL,
                "version" character varying,
                "gwpTimeframe" integer NOT NULL DEFAULT '100',
                "gwpSource" character varying NOT NULL DEFAULT 'AR5',
                "qualityRating" character varying,
                "uncertaintyPercentage" numeric(5,2),
                "metadata" json,
                "isActive" boolean NOT NULL DEFAULT true,
                "isDefault" boolean NOT NULL DEFAULT false,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_7b4372e5a43fdd1bb267484eb76" PRIMARY KEY ("id")
            )
        `);

        // Crear tabla ghg_activity_data
        await queryRunner.query(`
            CREATE TABLE "ghg_activity_data" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "description" text,
                "reportingPeriodStart" date NOT NULL,
                "reportingPeriodEnd" date NOT NULL,
                "scope" character varying NOT NULL,
                "category" character varying NOT NULL,
                "subCategory" character varying,
                "activityType" character varying,
                "activityAmount" numeric(15,6) NOT NULL,
                "activityUnit" character varying NOT NULL,
                "activityUnitDescription" character varying,
                "emissionFactorId" uuid,
                "customEmissionFactor" numeric(15,6),
                "customEmissionFactorSource" character varying,
                "co2Emissions" numeric(15,6),
                "ch4Emissions" numeric(15,6),
                "n2oEmissions" numeric(15,6),
                "totalCo2eEmissions" numeric(15,6),
                "facilityName" character varying,
                "facilityLocation" character varying,
                "country" character varying,
                "region" character varying,
                "inputMethod" character varying NOT NULL DEFAULT 'manual',
                "dataQuality" character varying NOT NULL DEFAULT 'estimated',
                "dataSource" character varying,
                "sourceDocument" character varying,
                "notes" text,
                "isVerified" boolean NOT NULL DEFAULT false,
                "verifiedBy" character varying,
                "verifiedAt" TIMESTAMP,
                "isApproved" boolean NOT NULL DEFAULT false,
                "approvedBy" character varying,
                "approvedAt" TIMESTAMP,
                "metadata" json,
                "userId" uuid NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_aecd70a560396ebbac03bc2f44e" PRIMARY KEY ("id")
            )
        `);

        // Crear tabla ghg_calculations
        await queryRunner.query(`
            CREATE TABLE "ghg_calculations" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "description" text,
                "reportingPeriodStart" date NOT NULL,
                "reportingPeriodEnd" date NOT NULL,
                "companyName" character varying,
                "reportingBoundary" character varying,
                "operationalBoundary" character varying NOT NULL DEFAULT 'operational_control',
                "reportingStandard" character varying NOT NULL DEFAULT 'ghg_protocol',
                "status" character varying NOT NULL DEFAULT 'draft',
                "scope1Total" numeric(15,6) NOT NULL DEFAULT '0',
                "scope2Total" numeric(15,6) NOT NULL DEFAULT '0',
                "scope3Total" numeric(15,6) NOT NULL DEFAULT '0',
                "totalEmissions" numeric(15,6) NOT NULL DEFAULT '0',
                "scope1Breakdown" json,
                "scope2Breakdown" json,
                "scope3Breakdown" json,
                "emissionsPerRevenue" numeric(15,6),
                "emissionsPerEmployee" numeric(15,6),
                "emissionsPerUnit" numeric(15,6),
                "intensityUnit" character varying,
                "revenue" numeric(15,2),
                "revenueCurrency" character varying,
                "numberOfEmployees" integer,
                "productionVolume" numeric(15,2),
                "productionUnit" character varying,
                "overallUncertainty" numeric(5,2),
                "dataQualityScore" character varying,
                "isThirdPartyVerified" boolean NOT NULL DEFAULT false,
                "verificationBody" character varying,
                "verificationStandard" character varying,
                "verificationDate" date,
                "verificationCertificateUrl" character varying,
                "methodologyNotes" text,
                "assumptions" json,
                "exclusions" json,
                "previousYearCalculationId" uuid,
                "previousYearTotal" numeric(15,6),
                "yearOverYearChange" numeric(5,2),
                "metadata" json,
                "userId" uuid NOT NULL,
                "calculatedAt" TIMESTAMP,
                "calculatedBy" character varying,
                "lastRecalculatedAt" TIMESTAMP,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_b570967d4d4e75e4181ad900ad1" PRIMARY KEY ("id")
            )
        `);

        // Crear tabla ghg_reports
        await queryRunner.query(`
            CREATE TABLE "ghg_reports" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "description" text,
                "reportType" character varying NOT NULL,
                "format" character varying NOT NULL DEFAULT 'pdf',
                "reportingStandard" character varying NOT NULL DEFAULT 'ghg_protocol',
                "reportingPeriodStart" date NOT NULL,
                "reportingPeriodEnd" date NOT NULL,
                "status" character varying NOT NULL DEFAULT 'draft',
                "fileName" character varying,
                "filePath" character varying,
                "s3Url" character varying,
                "fileSizeBytes" integer,
                "totalEmissions" numeric(15,6),
                "scope1Emissions" numeric(15,6),
                "scope2Emissions" numeric(15,6),
                "scope3Emissions" numeric(15,6),
                "emissionsIntensity" numeric(15,6),
                "intensityUnit" character varying,
                "yearOverYearChange" numeric(5,2),
                "previousPeriodReportId" uuid,
                "industryCode" character varying,
                "industryAverage" numeric(15,6),
                "industryPercentile" numeric(5,2),
                "dataQualityRating" character varying,
                "overallUncertainty" numeric(5,2),
                "isThirdPartyVerified" boolean NOT NULL DEFAULT false,
                "verificationBody" character varying,
                "verificationDate" date,
                "includeExecutiveSummary" boolean NOT NULL DEFAULT true,
                "includeMethodology" boolean NOT NULL DEFAULT true,
                "includeDataQuality" boolean NOT NULL DEFAULT true,
                "includeEmissionsBreakdown" boolean NOT NULL DEFAULT true,
                "includeIntensityMetrics" boolean NOT NULL DEFAULT true,
                "includeBenchmarking" boolean NOT NULL DEFAULT false,
                "includeReductionTargets" boolean NOT NULL DEFAULT false,
                "includeActionPlan" boolean NOT NULL DEFAULT false,
                "customSections" json,
                "executiveSummary" text,
                "keyFindings" text,
                "recommendations" text,
                "generatedAt" TIMESTAMP,
                "generatedBy" character varying,
                "generatorVersion" character varying,
                "generationParameters" json,
                "isPublic" boolean NOT NULL DEFAULT false,
                "shareToken" character varying,
                "shareTokenExpiry" TIMESTAMP,
                "sharedWithEmails" text,
                "metadata" json,
                "calculationId" uuid,
                "userId" uuid NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_9961bc6e1bad1115b323840304b" PRIMARY KEY ("id")
            )
        `);

        // Crear índices
        await queryRunner.query(`CREATE INDEX "IDX_dd4eb8b504d3be28b82452463b" ON "ghg_emission_factors" ("scope", "category")`);
        await queryRunner.query(`CREATE INDEX "IDX_f12c33ad8ff4f9c114f9c67f37" ON "ghg_emission_factors" ("category", "fuelType", "country", "year")`);
        await queryRunner.query(`CREATE INDEX "IDX_8f86f1c1f27e78e6ca122e07f2" ON "ghg_activity_data" ("createdAt")`);
        await queryRunner.query(`CREATE INDEX "IDX_aa8aa068765d13f7e8c963aa31" ON "ghg_activity_data" ("scope", "category")`);
        await queryRunner.query(`CREATE INDEX "IDX_325ea97328054c6f156a8ee52f" ON "ghg_activity_data" ("userId", "reportingPeriodStart", "reportingPeriodEnd")`);
        await queryRunner.query(`CREATE INDEX "IDX_4de1f4eb795f7cb68445590143" ON "ghg_calculations" ("status", "createdAt")`);
        await queryRunner.query(`CREATE INDEX "IDX_0e7d2efb84bf35daf05bb01e00" ON "ghg_calculations" ("userId", "reportingPeriodStart", "reportingPeriodEnd")`);
        await queryRunner.query(`CREATE INDEX "IDX_c1a1060d32926ae5db5de642a8" ON "ghg_reports" ("reportType", "status")`);
        await queryRunner.query(`CREATE INDEX "IDX_bdf652de0f97ff5627d43c160d" ON "ghg_reports" ("userId", "reportingPeriodStart", "reportingPeriodEnd")`);

        // Crear foreign keys
        await queryRunner.query(`ALTER TABLE "ghg_activity_data" ADD CONSTRAINT "FK_8ddf9f16953ad553c823801a639" FOREIGN KEY ("emissionFactorId") REFERENCES "ghg_emission_factors"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ghg_activity_data" ADD CONSTRAINT "FK_3178d492c67c3899be94da822dc" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ghg_calculations" ADD CONSTRAINT "FK_37cbabd29acb9891c463b5ea65d" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ghg_reports" ADD CONSTRAINT "FK_9bddfcc061fbe91f0a7074112d1" FOREIGN KEY ("calculationId") REFERENCES "ghg_calculations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ghg_reports" ADD CONSTRAINT "FK_ba886df9116d97b0dd21f96ed78" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar foreign keys
        await queryRunner.query(`ALTER TABLE "ghg_reports" DROP CONSTRAINT "FK_ba886df9116d97b0dd21f96ed78"`);
        await queryRunner.query(`ALTER TABLE "ghg_reports" DROP CONSTRAINT "FK_9bddfcc061fbe91f0a7074112d1"`);
        await queryRunner.query(`ALTER TABLE "ghg_calculations" DROP CONSTRAINT "FK_37cbabd29acb9891c463b5ea65d"`);
        await queryRunner.query(`ALTER TABLE "ghg_activity_data" DROP CONSTRAINT "FK_3178d492c67c3899be94da822dc"`);
        await queryRunner.query(`ALTER TABLE "ghg_activity_data" DROP CONSTRAINT "FK_8ddf9f16953ad553c823801a639"`);

        // Eliminar índices
        await queryRunner.query(`DROP INDEX "IDX_bdf652de0f97ff5627d43c160d"`);
        await queryRunner.query(`DROP INDEX "IDX_c1a1060d32926ae5db5de642a8"`);
        await queryRunner.query(`DROP INDEX "IDX_0e7d2efb84bf35daf05bb01e00"`);
        await queryRunner.query(`DROP INDEX "IDX_4de1f4eb795f7cb68445590143"`);
        await queryRunner.query(`DROP INDEX "IDX_325ea97328054c6f156a8ee52f"`);
        await queryRunner.query(`DROP INDEX "IDX_aa8aa068765d13f7e8c963aa31"`);
        await queryRunner.query(`DROP INDEX "IDX_8f86f1c1f27e78e6ca122e07f2"`);
        await queryRunner.query(`DROP INDEX "IDX_f12c33ad8ff4f9c114f9c67f37"`);
        await queryRunner.query(`DROP INDEX "IDX_dd4eb8b504d3be28b82452463b"`);

        // Eliminar tablas
        await queryRunner.query(`DROP TABLE "ghg_reports"`);
        await queryRunner.query(`DROP TABLE "ghg_calculations"`);
        await queryRunner.query(`DROP TABLE "ghg_activity_data"`);
        await queryRunner.query(`DROP TABLE "ghg_emission_factors"`);
    }
}
