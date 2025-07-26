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
import { GhgEmissionFactor, EmissionScope, EmissionCategory, Unit } from "./ghg-emission-factor.entity";

export enum DataInputMethod {
  MANUAL = "manual",
  CSV_UPLOAD = "csv_upload",
  API_INTEGRATION = "api_integration",
  OCR_EXTRACTION = "ocr_extraction",
  IOT_SENSOR = "iot_sensor",
}

export enum DataQuality {
  MEASURED = "measured", // Direct measurement
  CALCULATED = "calculated", // Calculated from other data
  ESTIMATED = "estimated", // Estimated/approximated
  PROXY = "proxy", // Proxy data used
}

@Entity("ghg_activity_data")
@Index(["userId", "reportingPeriodStart", "reportingPeriodEnd"])
@Index(["scope", "category"])
@Index(["createdAt"])
export class GhgActivityData {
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

  // Classification
  @Column({ type: "enum", enum: EmissionScope })
  scope!: EmissionScope;

  @Column({ type: "enum", enum: EmissionCategory })
  category!: EmissionCategory;

  @Column({ type: "varchar", nullable: true })
  subCategory?: string;

  @Column({ type: "varchar", nullable: true })
  activityType?: string; // e.g., "Vehicle fuel", "Office electricity"

  // Activity data
  @Column({ type: "decimal", precision: 15, scale: 6 })
  activityAmount!: number;

  @Column({ type: "enum", enum: Unit })
  activityUnit!: Unit;

  @Column({ type: "varchar", nullable: true })
  activityUnitDescription?: string;

  // Emission factor used
  @ManyToOne(() => GhgEmissionFactor, { nullable: true })
  @JoinColumn({ name: "emissionFactorId" })
  emissionFactor?: GhgEmissionFactor;

  @Column({ type: "uuid", nullable: true })
  emissionFactorId?: string;

  // Manual emission factor override
  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  customEmissionFactor?: number;

  @Column({ type: "varchar", nullable: true })
  customEmissionFactorSource?: string;

  // Calculated emissions (CO2e)
  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  co2Emissions?: number;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  ch4Emissions?: number;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  n2oEmissions?: number;

  @Column({ type: "decimal", precision: 15, scale: 6, nullable: true })
  totalCo2eEmissions?: number;

  // Location and facility information
  @Column({ type: "varchar", nullable: true })
  facilityName?: string;

  @Column({ type: "varchar", nullable: true })
  facilityLocation?: string;

  @Column({ type: "varchar", nullable: true })
  country?: string;

  @Column({ type: "varchar", nullable: true })
  region?: string;

  // Data quality and source
  @Column({ type: "enum", enum: DataInputMethod, default: DataInputMethod.MANUAL })
  inputMethod!: DataInputMethod;

  @Column({ type: "enum", enum: DataQuality, default: DataQuality.ESTIMATED })
  dataQuality!: DataQuality;

  @Column({ type: "varchar", nullable: true })
  dataSource?: string;

  @Column({ type: "varchar", nullable: true })
  sourceDocument?: string; // Reference to uploaded document

  @Column({ type: "text", nullable: true })
  notes?: string;

  // Verification and approval
  @Column({ type: "boolean", default: false })
  isVerified!: boolean;

  @Column({ type: "varchar", nullable: true })
  verifiedBy?: string;

  @Column({ type: "timestamp", nullable: true })
  verifiedAt?: Date;

  @Column({ type: "boolean", default: false })
  isApproved!: boolean;

  @Column({ type: "varchar", nullable: true })
  approvedBy?: string;

  @Column({ type: "timestamp", nullable: true })
  approvedAt?: Date;

  // Metadata for additional information
  @Column({ type: "json", nullable: true })
  metadata?: Record<string, any>;

  // User relationship
  @ManyToOne(() => User, (user) => user.expenses)
  @JoinColumn({ name: "userId" })
  user!: User;

  @Column({ type: "uuid" })
  userId!: string;

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
