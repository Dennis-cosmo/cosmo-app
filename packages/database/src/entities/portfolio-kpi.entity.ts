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
  RISK_LEVEL = "risk_level",

  // === NUEVOS KPIs FINANCIEROS ===

  // KPIs financieros básicos
  REVENUE_GROWTH = "revenue_growth",
  PROFIT_MARGIN = "profit_margin",
  DEBT_TO_EQUITY = "debt_to_equity",
  CURRENT_RATIO = "current_ratio",

  // KPIs de sostenibilidad financiera
  SUSTAINABLE_CAPEX_RATIO = "sustainable_capex_ratio",
  SUSTAINABLE_OPEX_RATIO = "sustainable_opex_ratio",

  // KPIs de financiamiento verde
  GREEN_FINANCING_RATIO = "green_financing_ratio",
  GREEN_BOND_ALLOCATION = "green_bond_allocation",
  SUSTAINABILITY_LINKED_FINANCING = "sustainability_linked_financing",

  // KPIs de riesgo ESG
  ESG_RISK_SCORE = "esg_risk_score",
  CLIMATE_RISK_SCORE = "climate_risk_score",
  TRANSITION_RISK_SCORE = "transition_risk_score",

  // KPIs de impacto
  CARBON_INTENSITY = "carbon_intensity",
  ENERGY_EFFICIENCY = "energy_efficiency",
  WATER_EFFICIENCY = "water_efficiency",

  // KPIs agregados del portfolio financiero
  PORTFOLIO_FINANCIAL_PERFORMANCE = "portfolio_financial_performance",
  PORTFOLIO_ESG_PERFORMANCE = "portfolio_esg_performance",
  PORTFOLIO_GREEN_FINANCING_EXPOSURE = "portfolio_green_financing_exposure",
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
