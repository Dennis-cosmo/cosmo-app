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
import { GhgActivityData } from "./ghg-activity-data.entity";

export enum CalculationStatus {
  DRAFT = "draft",
  CALCULATED = "calculated",
  VERIFIED = "verified",
  PUBLISHED = "published",
}

export enum ReportingStandard {
  GHG_PROTOCOL = "ghg_protocol",
  ISO_14064 = "iso_14064",
  CDP = "cdp",
  TCFD = "tcfd",
  CUSTOM = "custom",
}

export enum OperationalBoundary {
  OPERATIONAL_CONTROL = "operational_control",
  FINANCIAL_CONTROL = "financial_control",
  EQUITY_SHARE = "equity_share",
}

@Entity("ghg_calculations")
@Index(["userId", "reportingPeriodStart", "reportingPeriodEnd"])
@Index(["status", "createdAt"])
export class GhgCalculation {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  // Reporting period
  @Column({ type: "date" })
  reportingPeriodStart!: Date;

  @Column({ type: "date" })
  reportingPeriodEnd!: Date;

  // Company information
  @Column({ type: "varchar", nullable: true })
  companyName?: string;

  @Column({ type: "varchar", nullable: true })
  reportingBoundary?: string;

  @Column({ type: "enum", enum: OperationalBoundary, default: OperationalBoundary.OPERATIONAL_CONTROL })
  operationalBoundary!: OperationalBoundary;

  @Column({ type: "enum", enum: ReportingStandard, default: ReportingStandard.GHG_PROTOCOL })
  reportingStandard!: ReportingStandard;

  // Calculation status
  @Column({ type: "enum", enum: CalculationStatus, default: CalculationStatus.DRAFT })
  status!: CalculationStatus;

  // Total emissions by scope (tCO2e)
  @Column({ type: "decimal", precision: 15, scale: 6, default: 0 })
  scope1Total!: number;

  @Column({ type: "decimal", precision: 15, scale: 6, default: 0 })
  scope2Total!: number;

  @Column({ type: "decimal", precision: 15, scale: 6, default: 0 })
  scope3Total!: number;

  @Column({ type: "decimal", precision: 15, scale: 6, default: 0 })
  totalEmissions!: number;

  // Emissions breakdown by category
  @Column({ type: "json", nullable: true })
  scope1Breakdown?: Record<string, number>;

  @Column({ type: "json", nullable: true })
  scope2Breakdown?: Record<string, number>;

  @Column({ type: "json", nullable: true })
  scope3Breakdown?: Record<string, number>;

  // Intensity metrics
  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  emissionsPerRevenue?: number; // tCO2e per $ revenue

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  emissionsPerEmployee?: number; // tCO2e per employee

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  emissionsPerUnit?: number; // tCO2e per unit of product/service

  @Column({ type: "varchar", nullable: true })
  intensityUnit?: string; // Description of the intensity unit

  // Business metrics for intensity calculations
  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  revenue?: number;

  @Column({ type: "varchar", nullable: true })
  revenueCurrency?: string;

  @Column({ type: "int", nullable: true })
  numberOfEmployees?: number;

  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  productionVolume?: number;

  @Column({ type: "varchar", nullable: true })
  productionUnit?: string;

  // Quality and uncertainty
  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  overallUncertainty?: number; // Percentage

  @Column({ type: "varchar", nullable: true })
  dataQualityScore?: string; // High, Medium, Low

  // Verification information
  @Column({ type: "boolean", default: false })
  isThirdPartyVerified!: boolean;

  @Column({ type: "varchar", nullable: true })
  verificationBody?: string;

  @Column({ type: "varchar", nullable: true })
  verificationStandard?: string;

  @Column({ type: "date", nullable: true })
  verificationDate?: Date;

  @Column({ type: "varchar", nullable: true })
  verificationCertificateUrl?: string;

  // Calculation methodology and assumptions
  @Column({ type: "text", nullable: true })
  methodologyNotes?: string;

  @Column({ type: "json", nullable: true })
  assumptions?: Record<string, any>;

  @Column({ type: "json", nullable: true })
  exclusions?: Record<string, any>;

  // Previous year comparison
  @Column({ type: "uuid", nullable: true })
  previousYearCalculationId?: string;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  previousYearTotal?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  yearOverYearChange?: number; // Percentage change

  // Metadata
  @Column({ type: "json", nullable: true })
  metadata?: Record<string, any>;

  // Relationships
  @OneToMany(() => GhgActivityData, (activityData) => activityData.user)
  activityData!: GhgActivityData[];

  @ManyToOne(() => User)
  @JoinColumn({ name: "userId" })
  user!: User;

  @Column({ type: "uuid" })
  userId!: string;

  // Calculation timestamps
  @Column({ type: "timestamp", nullable: true })
  calculatedAt?: Date;

  @Column({ type: "varchar", nullable: true })
  calculatedBy?: string;

  @Column({ type: "timestamp", nullable: true })
  lastRecalculatedAt?: Date;

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
