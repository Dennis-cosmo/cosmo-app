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
import { CompanyProfile } from "./company-profile.entity";

@Entity("portfolio_companies")
export class PortfolioCompany {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "portfolio_id" })
  @Index()
  portfolioId!: string;

  @ManyToOne(() => Portfolio, { onDelete: "CASCADE" })
  @JoinColumn({ name: "portfolio_id" })
  portfolio!: Portfolio;

  @Column({ name: "company_profile_id" })
  @Index()
  companyProfileId!: string;

  @ManyToOne(() => CompanyProfile, { onDelete: "CASCADE" })
  @JoinColumn({ name: "company_profile_id" })
  companyProfile!: CompanyProfile;

  @Column({ type: "decimal", precision: 5, scale: 2 })
  weight!: number; // Porcentaje del portfolio (0-100)

  // === CAMPOS CRÍTICOS DE NEGOCIO ===
  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  investmentAmount?: number; // Monto invertido en esta empresa

  @Column({ type: "date", nullable: true })
  entryDate?: Date; // Fecha de entrada al portfolio

  @Column({ type: "date", nullable: true })
  exitDate?: Date; // Fecha de salida (si aplica)

  @Column({ type: "varchar", length: 100, nullable: true })
  entryReason?: string; // Razón de entrada

  @Column({ type: "varchar", length: 100, nullable: true })
  exitReason?: string; // Razón de salida

  @Column({ type: "boolean", default: true })
  isActive?: boolean; // Si la empresa está activa en el portfolio

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  performance?: number; // Rendimiento individual (%)

  @Column({ type: "text", nullable: true })
  notes?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
