import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
} from "typeorm";

export class CreatePortfolioAnalysisTable1755585741352
  implements MigrationInterface
{
  name = "CreatePortfolioAnalysisTable1755585741352";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "portfolio_analyses",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "uuid_generate_v4()",
          },
          {
            name: "portfolio_id",
            type: "uuid",
          },
          {
            name: "analysis_data",
            type: "jsonb",
          },
          {
            name: "metadata",
            type: "jsonb",
          },
          {
            name: "status",
            type: "varchar",
            length: "20",
            default: "'completed'",
          },
          {
            name: "error_message",
            type: "text",
            isNullable: true,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "now()",
          },
          {
            name: "updated_at",
            type: "timestamp",
            default: "now()",
          },
        ],
      }),
      true
    );

    await queryRunner.createForeignKey(
      "portfolio_analyses",
      new TableForeignKey({
        columnNames: ["portfolio_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "portfolios",
        onDelete: "CASCADE",
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable("portfolio_analyses");
    if (table) {
      const foreignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf("portfolio_id") !== -1
      );
      if (foreignKey) {
        await queryRunner.dropForeignKey("portfolio_analyses", foreignKey);
      }
    }
    await queryRunner.dropTable("portfolio_analyses");
  }
}

