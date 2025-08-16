import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from "typeorm";
import { User } from "./user.entity";
import { PortfolioCompany } from "./portfolio-company.entity";
import { PortfolioKPI } from "./portfolio-kpi.entity";

export enum PortfolioVisibility {
  PRIVATE = "private",
  PUBLIC = "public",
}

export enum RiskProfile {
  CONSERVATIVE = "conservative",
  MODERATE = "moderate",
  AGGRESSIVE = "aggressive",
}

export enum InvestmentStrategy {
  ESG_FOCUSED = "esg_focused",
  SUSTAINABLE_GROWTH = "sustainable_growth",
  IMPACT_INVESTING = "impact_investing",
  GREEN_TECH = "green_tech",
  DIVERSIFIED = "diversified",
}

@Entity("portfolios")
export class Portfolio {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  @Index()
  userId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: User;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({
    type: "enum",
    enum: PortfolioVisibility,
    default: PortfolioVisibility.PRIVATE,
  })
  visibility!: PortfolioVisibility;

  // === CAMPOS CRÍTICOS DE NEGOCIO ===
  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  totalInvestment?: number; // Inversión total del portfolio

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  targetReturn?: number; // Retorno objetivo (%)

  @Column({
    type: "enum",
    enum: InvestmentStrategy,
    nullable: true,
  })
  investmentStrategy?: InvestmentStrategy; // Estrategia de inversión

  @Column({
    type: "enum",
    enum: RiskProfile,
    nullable: true,
  })
  riskProfile?: RiskProfile; // Perfil de riesgo

  @Column({ type: "date", nullable: true })
  targetDate?: Date; // Fecha objetivo del portfolio

  @Column({ type: "boolean", default: true })
  isActive?: boolean; // Si el portfolio está activo

  @Column({ type: "varchar", length: 100, nullable: true })
  benchmark?: string; // Benchmark de referencia

  // === CAMPOS DE AUDITORÍA ===
  @Column({ name: "created_by", nullable: true })
  createdBy?: string; // Quién creó el portfolio

  @Column({ name: "updated_by", nullable: true })
  updatedBy?: string; // Quién lo actualizó por última vez

  @Column({ type: "integer", default: 1 })
  version?: number; // Versión del portfolio para control de cambios

  @Column({ type: "jsonb", nullable: true })
  metadata?: any;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @DeleteDateColumn({ name: "deleted_at", nullable: true })
  deletedAt?: Date; // Soft delete

  // Relaciones
  @OneToMany(
    () => PortfolioCompany,
    (portfolioCompany) => portfolioCompany.portfolio,
    {
      cascade: true,
    }
  )
  portfolioCompanies!: PortfolioCompany[];

  @OneToMany(() => PortfolioKPI, (portfolioKPI) => portfolioKPI.portfolio, {
    cascade: true,
  })
  portfolioKPIs!: PortfolioKPI[];
}
