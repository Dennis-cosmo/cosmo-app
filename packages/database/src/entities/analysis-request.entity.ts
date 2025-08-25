import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { User } from "./user.entity";

export enum AnalysisRequestStatus {
  PENDING = "pending",
  APPROVED = "approved", 
  REJECTED = "rejected",
  EXPIRED = "expired"
}

export enum AnalysisRequestType {
  ONE_TIME = "one_time",     // Una sola vez
  MONTHLY = "monthly",       // Acceso por 30 días
  UNLIMITED = "unlimited"    // Acceso permanente
}

@Entity("analysis_requests")
@Index(["userId", "status"])
@Index(["status", "createdAt"])
export class AnalysisRequest {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  userId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: User;

  @Column({
    name: "request_type",
    type: "enum",
    enum: AnalysisRequestType,
    default: AnalysisRequestType.ONE_TIME,
  })
  requestType!: AnalysisRequestType;

  @Column({
    name: "status",
    type: "enum", 
    enum: AnalysisRequestStatus,
    default: AnalysisRequestStatus.PENDING,
  })
  status!: AnalysisRequestStatus;

  @Column({ name: "company_name", nullable: true })
  companyName?: string;

  @Column({ name: "business_justification", type: "text", nullable: true })
  businessJustification?: string;

  @Column({ name: "expected_expense_count", type: "integer", nullable: true })
  expectedExpenseCount?: number;

  @Column({ name: "admin_notes", type: "text", nullable: true })
  adminNotes?: string;

  @Column({ name: "approved_by", nullable: true })
  approvedBy?: string; // Email del admin que aprobó

  @Column({ name: "approved_at", type: "timestamp", nullable: true })
  approvedAt?: Date;

  @Column({ name: "expires_at", type: "timestamp", nullable: true })
  expiresAt?: Date;

  // Tracking de uso después de aprobación
  @Column({ name: "analysis_count_used", type: "integer", default: 0 })
  analysisCountUsed!: number;

  @Column({ name: "analysis_count_limit", type: "integer", nullable: true })
  analysisCountLimit?: number;

  @Column({ name: "tokens_used", type: "integer", default: 0 })
  tokensUsed!: number;

  @Column({ name: "estimated_cost_used", type: "decimal", precision: 10, scale: 6, default: 0 })
  estimatedCostUsed!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  // Helper methods
  get isActive(): boolean {
    return this.status === AnalysisRequestStatus.APPROVED && 
           (!this.expiresAt || this.expiresAt > new Date()) &&
           (!this.analysisCountLimit || this.analysisCountUsed < this.analysisCountLimit);
  }

  get daysUntilExpiry(): number | null {
    if (!this.expiresAt) return null;
    const now = new Date();
    const diff = this.expiresAt.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}