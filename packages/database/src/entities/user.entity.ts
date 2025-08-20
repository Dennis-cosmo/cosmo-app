import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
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
  @Index()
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

  // ID de la organización (campo directo)
  @Column({ name: "organization_id", nullable: true })
  @Index()
  organizationId?: string;

  // Relación con organización
  @ManyToOne(() => Organization, { nullable: true, eager: false })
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

  // Configuración de 2FA
  @Column({ nullable: true, type: "varchar" })
  twoFactorSecret?: string;

  @Column({ default: false, type: "boolean" })
  twoFactorEnabled!: boolean;

  @Column({ default: false, type: "boolean" })
  twoFactorVerified!: boolean;

  @Column({ nullable: true, type: "simple-array" })
  twoFactorBackupCodes?: string[];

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

  // Getter para obtener el nombre de la organización
  get organizationName(): string | undefined {
    return this.organization?.name;
  }

  // Métodos útiles
  get fullName(): string {
    return `${this.firstName || ''} ${this.lastName || ''}`.trim() || this.email;
  }

  get isVerified(): boolean {
    return this.emailVerified && this.status === 'active';
  }

  get canLogin(): boolean {
    return this.isVerified && this.isActive;
  }

  // Método para verificar si el usuario es de un tipo específico
  isType(type: RegistrationType): boolean {
    return this.registrationType === type;
  }

  // Método para verificar si el usuario es admin
  get isAdminUser(): boolean {
    return this.isAdmin;
  }
}
