import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAnalysisRequest1752229000000 implements MigrationInterface {
    name = 'CreateAnalysisRequest1752229000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Crear enums
        await queryRunner.query(`CREATE TYPE "public"."analysis_requests_request_type_enum" AS ENUM('one_time', 'monthly', 'unlimited')`);
        await queryRunner.query(`CREATE TYPE "public"."analysis_requests_status_enum" AS ENUM('pending', 'approved', 'rejected', 'expired')`);
        
        // Crear tabla analysis_requests
        await queryRunner.query(`
            CREATE TABLE "analysis_requests" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "request_type" "public"."analysis_requests_request_type_enum" NOT NULL DEFAULT 'one_time',
                "status" "public"."analysis_requests_status_enum" NOT NULL DEFAULT 'pending',
                "company_name" character varying,
                "business_justification" text,
                "expected_expense_count" integer,
                "admin_notes" text,
                "approved_by" character varying,
                "approved_at" TIMESTAMP,
                "expires_at" TIMESTAMP,
                "analysis_count_used" integer NOT NULL DEFAULT '0',
                "analysis_count_limit" integer,
                "tokens_used" integer NOT NULL DEFAULT '0',
                "estimated_cost_used" numeric(10,6) NOT NULL DEFAULT '0',
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_analysis_requests_id" PRIMARY KEY ("id")
            )
        `);

        // Crear índices
        await queryRunner.query(`CREATE INDEX "IDX_analysis_requests_user_status" ON "analysis_requests" ("user_id", "status")`);
        await queryRunner.query(`CREATE INDEX "IDX_analysis_requests_status_created" ON "analysis_requests" ("status", "created_at")`);
        
        // Agregar foreign key
        await queryRunner.query(`
            ALTER TABLE "analysis_requests" 
            ADD CONSTRAINT "FK_analysis_requests_user" 
            FOREIGN KEY ("user_id") 
            REFERENCES "users"("id") 
            ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar foreign key
        await queryRunner.query(`ALTER TABLE "analysis_requests" DROP CONSTRAINT "FK_analysis_requests_user"`);
        
        // Eliminar índices
        await queryRunner.query(`DROP INDEX "public"."IDX_analysis_requests_status_created"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_analysis_requests_user_status"`);
        
        // Eliminar tabla
        await queryRunner.query(`DROP TABLE "analysis_requests"`);
        
        // Eliminar enums
        await queryRunner.query(`DROP TYPE "public"."analysis_requests_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."analysis_requests_request_type_enum"`);
    }
}