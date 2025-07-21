import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Expense } from "./expense.entity";
import { Report } from "./report.entity";
import { SyncLog } from "./sync-log.entity";
import { Organization } from "./organization.entity";

export enum RegistrationType {
  COMPANY = "company",
  BANK = "bank",
  INVESTMENT = "investment",
}

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true, type: "varchar" })
  email!: string;

  @Column({ type: "varchar" })
  passwordHash!: string;

  @Column({ nullable: true, type: "varchar" })
  firstName?: string;

  @Column({ nullable: true, type: "varchar" })
  lastName?: string;

  @Column({ default: false, type: "boolean" })
  isAdmin!: boolean;

  @Column({ default: "active", type: "varchar" })
  status!: "active" | "inactive" | "suspended";

  // Relación con organización
  @ManyToOne(() => Organization, { nullable: true })
  @JoinColumn({ name: "organization_id" })
  organization?: Organization;

  // Tipo de registro (útil para lógica de negocio)
  @Column({
    type: "enum",
    enum: RegistrationType,
    default: RegistrationType.COMPANY,
  })
  registrationType!: RegistrationType;

  // Configuración y verificación
  @Column({ default: false, type: "boolean" })
  emailVerified!: boolean;

  @Column({ nullable: true, type: "varchar" })
  verificationToken?: string;

  @Column({ nullable: true, type: "timestamp" })
  verificationTokenExpiry?: Date;

  @Column({ default: false, type: "boolean" })
  onboardingCompleted!: boolean;

  // Integración con QuickBooks
  @Column({ nullable: true, type: "varchar" })
  quickbooksCompanyId?: string;

  @Column({ nullable: true, type: "varchar" })
  quickbooksAccessToken?: string;

  @Column({ nullable: true, type: "varchar" })
  quickbooksRefreshToken?: string;

  @Column({ default: true, type: "boolean" })
  isActive!: boolean;

  // Relaciones
  @OneToMany(() => Expense, (expense) => expense.user)
  expenses!: Expense[];

  @OneToMany(() => Report, (report) => report.user)
  reports!: Report[];

  @OneToMany(() => SyncLog, (syncLog) => syncLog.user)
  syncLogs!: SyncLog[];

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
