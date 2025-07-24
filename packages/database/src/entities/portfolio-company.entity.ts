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

  @Column({ type: "text", nullable: true })
  notes?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
} 