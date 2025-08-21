import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTokenUsage20250115000001 implements MigrationInterface {
    name = 'CreateTokenUsage20250115000001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Crear enum para ai_provider
        await queryRunner.query(`CREATE TYPE "public"."token_usage_ai_provider_enum" AS ENUM('openai', 'deepseek')`);
        
        // Crear tabla token_usage
        await queryRunner.query(`
            CREATE TABLE "token_usage" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "user_id" uuid NOT NULL,
                "analysis_result_id" uuid,
                "job_id" uuid,
                "ai_provider" "public"."token_usage_ai_provider_enum" NOT NULL,
                "ai_model" character varying(100) NOT NULL,
                "prompt_tokens" integer NOT NULL,
                "completion_tokens" integer NOT NULL,
                "total_tokens" integer NOT NULL,
                "estimated_cost_usd" numeric(10,6),
                "processing_time_ms" bigint NOT NULL,
                "operation_type" character varying(100) NOT NULL,
                "metadata" jsonb,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_token_usage_id" PRIMARY KEY ("id")
            )
        `);

        // Crear índices
        await queryRunner.query(`CREATE INDEX "IDX_token_usage_user_created" ON "token_usage" ("user_id", "created_at")`);
        await queryRunner.query(`CREATE INDEX "IDX_token_usage_ai_provider_created" ON "token_usage" ("ai_provider", "created_at")`);
        await queryRunner.query(`CREATE INDEX "IDX_token_usage_analysis_result" ON "token_usage" ("analysis_result_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_token_usage_job" ON "token_usage" ("job_id")`);
        
        // Agregar foreign keys
        await queryRunner.query(`
            ALTER TABLE "token_usage" 
            ADD CONSTRAINT "FK_token_usage_user" 
            FOREIGN KEY ("user_id") 
            REFERENCES "users"("id") 
            ON DELETE CASCADE
        `);
        
        await queryRunner.query(`
            ALTER TABLE "token_usage" 
            ADD CONSTRAINT "FK_token_usage_analysis_result" 
            FOREIGN KEY ("analysis_result_id") 
            REFERENCES "sustainability_analysis_results"("id") 
            ON DELETE CASCADE
        `);
        
        await queryRunner.query(`
            ALTER TABLE "token_usage" 
            ADD CONSTRAINT "FK_token_usage_job" 
            FOREIGN KEY ("job_id") 
            REFERENCES "sustainability_jobs"("id") 
            ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Eliminar foreign keys
        await queryRunner.query(`ALTER TABLE "token_usage" DROP CONSTRAINT "FK_token_usage_job"`);
        await queryRunner.query(`ALTER TABLE "token_usage" DROP CONSTRAINT "FK_token_usage_analysis_result"`);
        await queryRunner.query(`ALTER TABLE "token_usage" DROP CONSTRAINT "FK_token_usage_user"`);
        
        // Eliminar índices
        await queryRunner.query(`DROP INDEX "public"."IDX_token_usage_job"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_token_usage_analysis_result"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_token_usage_ai_provider_created"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_token_usage_user_created"`);
        
        // Eliminar tabla
        await queryRunner.query(`DROP TABLE "token_usage"`);
        
        // Eliminar enum
        await queryRunner.query(`DROP TYPE "public"."token_usage_ai_provider_enum"`);
    }
}