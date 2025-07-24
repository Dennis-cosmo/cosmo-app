import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Portfolio } from "./portfolio.entity";

export enum KPIType {
  // COSMO KPIs (calculados automáticamente)
  TAXONOMY_ALIGNMENT = "taxonomy_alignment",
  SUSTAINABLE_TURNOVER = "sustainable_turnover", 
  SUSTAINABLE_CAPEX = "sustainable_capex",
  SUSTAINABLE_OPEX = "sustainable_opex",
  
  // Empresa KPIs (configurados manualmente)
  SUSTAINABLE_REVENUE_RATIO = "sustainable_revenue_ratio",
  LABOR_LITIGATION_RATIO = "labor_litigation_ratio",
  ENVIRONMENTAL_LITIGATION_RATIO = "environmental_litigation_ratio",
  
  // KPIs agregados del portfolio
  PORTFOLIO_ESG_SCORE = "portfolio_esg_score",
  SECTOR_DIVERSIFICATION = "sector_diversification",
  GEOGRAPHIC_DIVERSIFICATION = "geographic_diversification",
  RISK_LEVEL = "risk_level"
}

@Entity("portfolio_kpis")
export class PortfolioKPI {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "portfolio_id" })
  @Index()
  portfolioId!: string;

  @ManyToOne(() => Portfolio, { onDelete: "CASCADE" })
  @JoinColumn({ name: "portfolio_id" })
  portfolio!: Portfolio;

  @Column({
    type: "enum",
    enum: KPIType,
  })
  @Index()
  kpiType!: KPIType;

  @Column({ type: "decimal", precision: 10, scale: 4 })
  value!: number;

  @Column({ type: "varchar", nullable: true })
  unit?: string;

  @Column({ type: "text", nullable: true })
  formula?: string;

  @Column({ type: "text", nullable: true })
  explanation?: string;

  @CreateDateColumn({ name: "calculated_at" })
  calculatedAt!: Date;
} 