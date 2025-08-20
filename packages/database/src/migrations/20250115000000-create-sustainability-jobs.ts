import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";

export class CreateSustainabilityJobs20250115000000 implements MigrationInterface {
  name = "CreateSustainabilityJobs20250115000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "sustainability_jobs",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "gen_random_uuid()",
          },
          {
            name: "user_id",
            type: "uuid",
            isNullable: false,
          },
          {
            name: "status",
            type: "enum",
            enum: ["pending", "processing", "completed", "failed", "cancelled"],
            default: "'pending'",
          },
          {
            name: "job_type",
            type: "enum",
            enum: ["standard", "activities"],
            default: "'standard'",
          },
          {
            name: "total_expenses",
            type: "int",
            default: 0,
          },
          {
            name: "auto_save",
            type: "boolean",
            default: true,
          },
          {
            name: "email_notifications", 
            type: "boolean",
            default: true,
          },
          {
            name: "estimated_duration",
            type: "bigint",
            isNullable: true,
          },
          {
            name: "priority",
            type: "enum",
            enum: ["low", "normal", "high"],
            default: "'normal'",
          },
          {
            name: "current_batch",
            type: "int",
            default: 0,
          },
          {
            name: "total_batches",
            type: "int", 
            default: 1,
          },
          {
            name: "progress_percentage",
            type: "decimal",
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updated_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
          },
          {
            name: "started_at",
            type: "timestamp",
            isNullable: true,
          },
          {
            name: "completed_at",
            type: "timestamp",
            isNullable: true,
          },
          {
            name: "result",
            type: "jsonb",
            isNullable: true,
          },
          {
            name: "error",
            type: "text",
            isNullable: true,
          },
          {
            name: "metadata",
            type: "jsonb",
            isNullable: true,
          },
          {
            name: "saved_analysis_id",
            type: "varchar",
            isNullable: true,
          },
          {
            name: "notification_sent",
            type: "boolean",
            default: false,
          },
        ],
        foreignKeys: [
          {
            columnNames: ["user_id"],
            referencedTableName: "users",
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
          },
        ],
      }),
      true
    );

    // Create indexes for better performance
    await queryRunner.createIndex(
      "sustainability_jobs",
      new TableIndex({
        name: "idx_sustainability_jobs_user_status",
        columnNames: ["user_id", "status"],
      })
    );

    await queryRunner.createIndex(
      "sustainability_jobs", 
      new TableIndex({
        name: "idx_sustainability_jobs_status_created",
        columnNames: ["status", "created_at"],
      })
    );

    await queryRunner.createIndex(
      "sustainability_jobs",
      new TableIndex({
        name: "idx_sustainability_jobs_created_at",
        columnNames: ["created_at"],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("sustainability_jobs");
  }
}