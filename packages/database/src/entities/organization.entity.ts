import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from "typeorm";

export enum OrganizationType {
  COMPANY = "company",
  BANK = "bank",
  INVESTMENT = "investment",
}

export enum OrganizationStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
  PENDING_VERIFICATION = "pending_verification",
}

@Entity("organizations")
export class Organization {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({
    type: "enum",
    enum: OrganizationType,
    default: OrganizationType.COMPANY,
  })
  @Index()
  type!: OrganizationType;

  @Column({
    type: "enum",
    enum: OrganizationStatus,
    default: OrganizationStatus.ACTIVE,
  })
  @Index()
  status!: OrganizationStatus;

  // Países de operación (sin límite)
  @Column({ type: "simple-array", nullable: true })
  operatingCountries?: string[];

  // Campos específicos por tipo de registro
  @Column({ type: "varchar", nullable: true })
  representativeName?: string;

  @Column({ type: "varchar", nullable: true })
  representativePosition?: string;

  // Campos específicos para bancos
  @Column({ type: "simple-array", nullable: true })
  structuredProducts?: string[];

  @Column({ type: "varchar", nullable: true })
  regulatoryLicense?: string;

  // Campos específicos para inversiones
  @Column({ type: "varchar", nullable: true })
  investmentType?: string;

  @Column({ type: "varchar", nullable: true })
  legalEntityRegistration?: string;

  @Column({ type: "varchar", nullable: true })
  ultimateBeneficiaryOwner?: string;

  @Column({ type: "varchar", nullable: true })
  esgCertificationPath?: string;

  // Metadatos
  @Column({ type: "jsonb", nullable: true })
  metadata?: any;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  // Relaciones
  @OneToMany("User", "organization")
  users!: any[];

  @OneToOne("CompanyProfile", "organization")
  companyProfile?: any;
} 