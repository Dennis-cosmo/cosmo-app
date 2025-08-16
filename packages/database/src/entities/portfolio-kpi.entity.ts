import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Portfolio } from "./portfolio.entity";

export enum KPIType {
  // === KPIs BÁSICOS DEL PORTFOLIO ===
  COMPANIES_COUNT = "companies_count",
  TOTAL_WEIGHT = "total_weight",
  TOTAL_INVESTMENT = "total_investment",
  AVG_SUSTAINABILITY_SCORE = "avg_sustainability_score",
  AVG_TAXONOMY_ALIGNMENT = "avg_taxonomy_alignment",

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

export enum KPIPeriod {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly",
  QUARTERLY = "quarterly",
  YEARLY = "yearly",
}

export enum KPITrend {
  UP = "up",
  DOWN = "down",
  STABLE = "stable",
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

  @Column({ type: "decimal", precision: 18, scale: 4 })
  value!: number;

  // === CAMPOS CRÍTICOS DE NEGOCIO ===
  @Column({ type: "decimal", precision: 18, scale: 4, nullable: true })
  targetValue?: number; // Valor objetivo

  @Column({ type: "decimal", precision: 18, scale: 4, nullable: true })
  previousValue?: number; // Valor anterior para comparación

  @Column({
    type: "enum",
    enum: KPIPeriod,
    default: KPIPeriod.MONTHLY,
  })
  period?: KPIPeriod; // Período del KPI

  @Column({ type: "date", nullable: true })
  periodStart?: Date; // Inicio del período

  @Column({ type: "date", nullable: true })
  periodEnd?: Date; // Fin del período

  @Column({
    type: "enum",
    enum: KPITrend,
    nullable: true,
  })
  trend?: KPITrend; // Tendencia

  @Column({ type: "boolean", default: false })
  isCustom?: boolean; // Si es un KPI personalizado

  @Column({ type: "varchar", nullable: true })
  unit?: string;

  @Column({ type: "text", nullable: true })
  formula?: string;

  @Column({ type: "text", nullable: true })
  explanation?: string;

  @CreateDateColumn({ name: "calculated_at" })
  calculatedAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
