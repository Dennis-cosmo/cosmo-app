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
} from "typeorm";
import { User } from "./user.entity";
import { PortfolioCompany } from "./portfolio-company.entity";
import { PortfolioKPI } from "./portfolio-kpi.entity";

export enum PortfolioVisibility {
  PRIVATE = "private",
  PUBLIC = "public",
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

  @Column({ type: "jsonb", nullable: true })
  metadata?: any;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  // Relaciones
  @OneToMany(() => PortfolioCompany, (portfolioCompany) => portfolioCompany.portfolio, {
    cascade: true,
  })
  portfolioCompanies!: PortfolioCompany[];

  @OneToMany(() => PortfolioKPI, (portfolioKPI) => portfolioKPI.portfolio, {
    cascade: true,
  })
  portfolioKPIs!: PortfolioKPI[];
} 