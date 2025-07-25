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
import { User } from "./user.entity";
import { GhgCalculation } from "./ghg-calculation.entity";

export enum GhgReportType {
  INVENTORY = "inventory", // Full GHG inventory
  FOOTPRINT = "footprint", // Carbon footprint summary
  VERIFICATION = "verification", // Third-party verification report
  BENCHMARK = "benchmark", // Industry benchmark comparison
  PROGRESS = "progress", // Progress tracking report
}

export enum GhgReportFormat {
  PDF = "pdf",
  EXCEL = "excel",
  CSV = "csv",
  JSON = "json",
  XML = "xml",
}

export enum GhgReportStandard {
  GHG_PROTOCOL = "ghg_protocol",
  ISO_14064_1 = "iso_14064_1",
  CDP = "cdp",
  TCFD = "tcfd",
  GRI = "gri",
  SASB = "sasb",
  CUSTOM = "custom",
}

@Entity("ghg_reports")
@Index(["userId", "reportingPeriodStart", "reportingPeriodEnd"])
@Index(["reportType", "status"])
export class GhgReport {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "enum", enum: GhgReportType })
  reportType!: GhgReportType;

  @Column({ type: "enum", enum: GhgReportFormat, default: GhgReportFormat.PDF })
  format!: GhgReportFormat;

  @Column({ type: "enum", enum: GhgReportStandard, default: GhgReportStandard.GHG_PROTOCOL })
  reportingStandard!: GhgReportStandard;

  // Reporting period
  @Column({ type: "date" })
  reportingPeriodStart!: Date;

  @Column({ type: "date" })
  reportingPeriodEnd!: Date;

  // Status
  @Column({ type: "varchar", default: "draft" })
  status!: "draft" | "generated" | "published" | "archived";

  // File information
  @Column({ type: "varchar", nullable: true })
  fileName?: string;

  @Column({ type: "varchar", nullable: true })
  filePath?: string;

  @Column({ type: "varchar", nullable: true })
  s3Url?: string;

  @Column({ type: "int", nullable: true })
  fileSizeBytes?: number;

  // Report content summary
  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  totalEmissions!: number; // Total tCO2e

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  scope1Emissions?: number;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  scope2Emissions?: number;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  scope3Emissions?: number;

  // Intensity metrics
  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  emissionsIntensity?: number;

  @Column({ type: "varchar", nullable: true })
  intensityUnit?: string;

  // Comparison with previous periods
  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  yearOverYearChange?: number; // Percentage

  @Column({ type: "uuid", nullable: true })
  previousPeriodReportId?: string;

  // Industry benchmarking
  @Column({ type: "varchar", nullable: true })
  industryCode?: string;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  industryAverage?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  industryPercentile?: number;

  // Quality and assurance
  @Column({ type: "varchar", nullable: true })
  dataQualityRating?: string; // High, Medium, Low

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  overallUncertainty?: number;

  @Column({ type: "boolean", default: false })
  isThirdPartyVerified!: boolean;

  @Column({ type: "varchar", nullable: true })
  verificationBody?: string;

  @Column({ type: "date", nullable: true })
  verificationDate?: Date;

  // Report sections included
  @Column({ type: "boolean", default: true })
  includeExecutiveSummary!: boolean;

  @Column({ type: "boolean", default: true })
  includeMethodology!: boolean;

  @Column({ type: "boolean", default: true })
  includeDataQuality!: boolean;

  @Column({ type: "boolean", default: true })
  includeEmissionsBreakdown!: boolean;

  @Column({ type: "boolean", default: true })
  includeIntensityMetrics!: boolean;

  @Column({ type: "boolean", default: false })
  includeBenchmarking!: boolean;

  @Column({ type: "boolean", default: false })
  includeReductionTargets!: boolean;

  @Column({ type: "boolean", default: false })
  includeActionPlan!: boolean;

  // Custom sections and content
  @Column({ type: "json", nullable: true })
  customSections?: Record<string, any>;

  @Column({ type: "text", nullable: true })
  executiveSummary?: string;

  @Column({ type: "text", nullable: true })
  keyFindings?: string;

  @Column({ type: "text", nullable: true })
  recommendations?: string;

  // Generation metadata
  @Column({ type: "timestamp", nullable: true })
  generatedAt?: Date;

  @Column({ type: "varchar", nullable: true })
  generatedBy?: string;

  @Column({ type: "varchar", nullable: true })
  generatorVersion?: string;

  @Column({ type: "json", nullable: true })
  generationParameters?: Record<string, any>;

  // Access and sharing
  @Column({ type: "boolean", default: false })
  isPublic!: boolean;

  @Column({ type: "varchar", nullable: true })
  shareToken?: string;

  @Column({ type: "timestamp", nullable: true })
  shareTokenExpiry?: Date;

  @Column({ type: "simple-array", nullable: true })
  sharedWithEmails?: string[];

  // Metadata
  @Column({ type: "json", nullable: true })
  metadata?: Record<string, any>;

  // Relationships
  @ManyToOne(() => GhgCalculation, { nullable: true })
  @JoinColumn({ name: "calculationId" })
  calculation?: GhgCalculation;

  @Column({ type: "uuid", nullable: true })
  calculationId?: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "userId" })
  user!: User;

  @Column({ type: "uuid" })
  userId!: string;

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
