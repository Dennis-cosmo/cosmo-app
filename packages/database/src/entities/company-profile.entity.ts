import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Organization } from "./organization.entity";

export enum ProfileVisibilityStatus {
  PRIVATE = "private",
  VISIBLE = "visible",
  PENDING_APPROVAL = "pending_approval",
}

export enum SustainabilityMaturityLevel {
  BEGINNER = "beginner",
  DEVELOPING = "developing",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
  LEADER = "leader",
}

@Entity("company_profiles")
export class CompanyProfile {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  @Index()
  userId!: string;

  @ManyToOne("User")
  @JoinColumn({ name: "user_id" })
  user!: any;

  // Relación con organización
  @OneToOne(() => Organization, { nullable: true })
  @JoinColumn({ name: "organization_id" })
  organization?: Organization;

  // Estado de visibilidad
  @Column({
    type: "enum",
    enum: ProfileVisibilityStatus,
    default: ProfileVisibilityStatus.PRIVATE,
  })
  @Index()
  visibilityStatus!: ProfileVisibilityStatus;

  // Información básica de la empresa
  @Column({ type: "varchar" })
  companyName!: string;

  @Column({ type: "varchar", nullable: true })
  companyLegalName?: string;

  @Column({ type: "varchar", nullable: true })
  taxId?: string;

  @Column({ type: "varchar", nullable: true })
  industry?: string;

  @Column({ type: "varchar", nullable: true })
  companySize?: string;

  @Column({ type: "varchar", nullable: true })
  website?: string;

  @Column({ type: "varchar", nullable: true })
  country?: string;

  @Column({ type: "varchar", nullable: true })
  address?: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  // Información de contacto
  @Column({ type: "varchar", nullable: true })
  contactEmail?: string;

  @Column({ type: "varchar", nullable: true })
  contactPhone?: string;

  @Column({ type: "varchar", nullable: true })
  contactPerson?: string;

  @Column({ type: "varchar", nullable: true })
  contactPosition?: string;

  // Métricas de sostenibilidad
  @Column({
    type: "enum",
    enum: SustainabilityMaturityLevel,
    default: SustainabilityMaturityLevel.BEGINNER,
  })
  sustainabilityMaturityLevel!: SustainabilityMaturityLevel;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  overallSustainabilityScore?: number; // Score del último análisis

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  globalAverageSustainabilityScore?: number; // Promedio de todos los análisis

  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  totalGreenInvestment?: number;

  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  annualRevenue?: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  carbonFootprint?: number; // tCO2e

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  energyConsumption?: number; // MWh

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  waterConsumption?: number; // m³

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  wasteReductionPercentage?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  renewableEnergyPercentage?: number;

  // Certificaciones y metas
  @Column({ type: "simple-array", nullable: true })
  certifications?: string[];

  @Column({ type: "simple-array", nullable: true })
  sustainabilityGoals?: string[];

  @Column({ type: "varchar", nullable: true })
  sustainabilityBudgetRange?: string;

  @Column({ type: "text", nullable: true })
  sustainabilityNotes?: string;

  // Alineación con taxonomía EU (legacy - mantener para compatibilidad)
  @Column({ type: "simple-array", nullable: true })
  euTaxonomySectorIds?: number[];

  @Column({ type: "simple-array", nullable: true })
  euTaxonomySectorNames?: string[];

  @Column({ type: "jsonb", nullable: true })
  euTaxonomyActivities?: any[];

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  taxonomyAlignmentPercentage?: number;

  // Nuevos campos para taxonomías multi-país
  @Column({ type: "jsonb", nullable: true })
  taxonomyData?: any; // Datos de taxonomías por país en formato JSONB

  @Column({ type: "jsonb", nullable: true })
  multiCountryTaxonomies?: any; // Configuración de taxonomías multi-país

  @Column({ type: "varchar", length: 2, default: "EU", nullable: true })
  primaryTaxonomyCountry?: string; // País principal para análisis de taxonomía

  // Análisis más reciente
  @Column({ name: "latest_analysis_id", nullable: true })
  latestAnalysisId?: string;

  @Column({ name: "latest_analysis_date", type: "timestamp", nullable: true })
  @Index()
  latestAnalysisDate?: Date;

  @Column({ type: "integer", nullable: true })
  totalAnalysesCompleted?: number;

  // Información financiera (rangos para privacidad)
  @Column({ type: "varchar", nullable: true })
  revenueRange?: string; // "1M-5M", "5M-10M", etc.

  @Column({ type: "varchar", nullable: true })
  fundingStage?: string; // "seed", "series-a", "series-b", etc.

  @Column({ type: "varchar", nullable: true })
  investmentNeed?: string; // "0-1M", "1M-5M", etc.

  @Column({ type: "simple-array", nullable: true })
  investmentPurpose?: string[]; // ["expansion", "sustainability", "technology"]

  // Metadatos del perfil
  @Column({
    name: "profile_completion_percentage",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  profileCompletionPercentage?: number;

  @Column({ name: "last_updated_by_user", type: "timestamp", nullable: true })
  lastUpdatedByUser?: Date;

  @Column({ name: "approval_requested_at", type: "timestamp", nullable: true })
  approvalRequestedAt?: Date;

  @Column({ name: "approved_at", type: "timestamp", nullable: true })
  approvedAt?: Date;

  @Column({ name: "views_count", type: "integer", default: 0 })
  viewsCount!: number;

  @Column({ name: "inquiries_count", type: "integer", default: 0 })
  inquiriesCount!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
