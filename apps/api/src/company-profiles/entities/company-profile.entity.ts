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
import { User } from "@cosmo/database";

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

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user!: User;

  @Column({
    type: "enum",
    enum: ProfileVisibilityStatus,
    default: ProfileVisibilityStatus.PRIVATE,
  })
  visibilityStatus!: ProfileVisibilityStatus;

  // Información básica de la empresa
  @Column()
  companyName!: string;

  @Column({ nullable: true })
  companyLegalName?: string;

  @Column({ nullable: true })
  taxId?: string;

  @Column({ nullable: true })
  industry?: string;

  @Column({ nullable: true })
  companySize?: string;

  @Column({ nullable: true })
  website?: string;

  @Column({ nullable: true })
  country?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  // Información de contacto
  @Column({ nullable: true })
  contactEmail?: string;

  @Column({ nullable: true })
  contactPhone?: string;

  @Column({ nullable: true })
  contactPerson?: string;

  @Column({ nullable: true })
  contactPosition?: string;

  // Información de sostenibilidad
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

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  taxonomyAlignmentPercentage?: number;

  @Column({ name: "latest_analysis_id", nullable: true })
  latestAnalysisId?: string;

  @Column({ name: "latest_analysis_date", type: "timestamp", nullable: true })
  latestAnalysisDate?: Date;

  @Column({ name: "totalAnalysesCompleted", type: "int", default: 0 })
  totalAnalysesCompleted!: number;

  // KPIs ambientales (estimaciones)
  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  carbonFootprint?: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  energyConsumption?: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  waterConsumption?: number;

  // Sectores y actividades EU Taxonomy
  @Column({ type: "jsonb", nullable: true })
  euTaxonomySectorIds?: number[];

  @Column({ type: "jsonb", nullable: true })
  euTaxonomySectorNames?: string[];

  @Column({ type: "jsonb", nullable: true })
  euTaxonomyActivities?: any[];

  // Información adicional de sostenibilidad
  @Column({ nullable: true })
  sustainabilityBudgetRange?: string;

  @Column({ type: "text", nullable: true })
  sustainabilityNotes?: string;

  @Column({ type: "jsonb", nullable: true })
  certifications?: string[];

  // Información de inversión
  @Column({ nullable: true })
  revenueRange?: string;

  @Column({ nullable: true })
  fundingStage?: string;

  @Column({ nullable: true })
  investmentNeed?: string;

  @Column({ type: "jsonb", nullable: true })
  investmentPurpose?: string[];

  // Metadatos del perfil
  @Column({ name: "profile_completion_percentage", type: "int", nullable: true })
  profileCompletionPercentage?: number;

  @Column({ name: "last_updated_by_user", type: "timestamp", nullable: true })
  lastUpdatedByUser?: Date;

  @Column({ name: "approval_requested_at", type: "timestamp", nullable: true })
  approvalRequestedAt?: Date;

  @Column({ name: "approved_at", type: "timestamp", nullable: true })
  approvedAt?: Date;

  // Estadísticas de interacción
  @Column({ name: "views_count", type: "int", default: 0 })
  viewsCount!: number;

  @Column({ name: "inquiries_count", type: "int", default: 0 })
  inquiriesCount!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
