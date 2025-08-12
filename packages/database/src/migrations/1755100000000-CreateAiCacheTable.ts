import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";

export class CreateAiCacheTable1755100000000 implements MigrationInterface {
    name = 'CreateAiCacheTable1755100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create ai_cache table
        await queryRunner.createTable(
            new Table({
                name: "ai_cache",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                        generationStrategy: "uuid",
                        default: "uuid_generate_v4()"
                    },
                    {
                        name: "key",
                        type: "varchar",
                        isNullable: false
                    },
                    {
                        name: "result",
                        type: "text",
                        isNullable: false
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        isNullable: false
                    },
                    {
                        name: "expiresAt",
                        type: "timestamp",
                        isNullable: false
                    },
                    {
                        name: "promptTokens",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "completionTokens",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "totalTokens",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "model",
                        type: "varchar",
                        isNullable: true
                    }
                ]
            }),
            true
        );

        // Create index on key column for fast lookups
        await queryRunner.createIndex("ai_cache", new TableIndex({
            name: "IDX_ai_cache_key",
            columnNames: ["key"]
        }));

        // Create index on expiresAt for efficient cleanup
        await queryRunner.createIndex("ai_cache", new TableIndex({
            name: "IDX_ai_cache_expires_at",
            columnNames: ["expiresAt"]
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop indices first
        await queryRunner.dropIndex("ai_cache", "IDX_ai_cache_expires_at");
        await queryRunner.dropIndex("ai_cache", "IDX_ai_cache_key");
        
        // Drop table
        await queryRunner.dropTable("ai_cache");
    }
}