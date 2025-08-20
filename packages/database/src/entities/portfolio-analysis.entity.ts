import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Portfolio } from "./portfolio.entity";

@Entity("portfolio_analyses")
export class PortfolioAnalysis {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "portfolio_id", type: "uuid" })
  portfolioId!: string;

  @ManyToOne(() => Portfolio, { onDelete: "CASCADE" })
  @JoinColumn({ name: "portfolio_id" })
  portfolio!: Portfolio;

  @Column({ name: "analysis_data", type: "jsonb" })
  analysisData!: any;

  @Column({ name: "metadata", type: "jsonb" })
  metadata!: {
    confidenceLevel: number;
    dataQuality: string;
    analysisDate: Date;
    processingTime: number;
    aiProvider: string;
  };

  @Column({ name: "status", type: "varchar", length: 20, default: "completed" })
  status!: "pending" | "processing" | "completed" | "failed";

  @Column({ name: "error_message", type: "text", nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
