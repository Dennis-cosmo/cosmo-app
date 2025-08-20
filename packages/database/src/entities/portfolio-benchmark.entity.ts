import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum BenchmarkType {
  MARKET_INDEX = "market_index",
  SECTOR_SPECIFIC = "sector_specific",
  ESG_FOCUSED = "esg_focused",
  CUSTOM = "custom",
}

@Entity("portfolio_benchmarks")
export class PortfolioBenchmark {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({
    type: "enum",
    enum: BenchmarkType,
    default: BenchmarkType.MARKET_INDEX,
  })
  @Index()
  type!: BenchmarkType;

  @Column({ type: "jsonb" })
  composition!: {
    companies: Array<{
      companyId: string;
      companyName: string;
      weight: number;
    }>;
    sectors: Record<string, number>;
    regions: Record<string, number>;
  };

  @Column({ type: "jsonb" })
  metrics!: {
    esgScore: number;
    taxonomyAlignment: number;
    carbonIntensity: number;
    volatility: number;
    sharpeRatio: number;
    totalReturn: number;
  };

  @Column({ type: "boolean", default: true })
  isActive!: boolean;

  @Column({ type: "boolean", default: false })
  isDefault!: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
