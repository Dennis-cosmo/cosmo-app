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

export type SustainabilityJobStatus = 
  | "pending" 
  | "processing" 
  | "completed" 
  | "failed" 
  | "cancelled";

export type SustainabilityJobType = "standard" | "activities";

@Entity("sustainability_jobs")
@Index(["userId", "status"])
@Index(["status", "createdAt"])
export class SustainabilityJob {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  userId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: User;

  @Column({
    type: "enum",
    enum: ["pending", "processing", "completed", "failed", "cancelled"],
    default: "pending",
  })
  status!: SustainabilityJobStatus;

  @Column({
    type: "enum", 
    enum: ["standard", "activities"],
    default: "standard",
    name: "job_type"
  })
  jobType!: SustainabilityJobType;

  @Column({ name: "total_expenses", type: "int", default: 0 })
  totalExpenses!: number;

  @Column({ name: "auto_save", type: "boolean", default: true })
  autoSave!: boolean;

  @Column({ name: "email_notifications", type: "boolean", default: true })
  emailNotifications!: boolean;

  @Column({ name: "estimated_duration", type: "bigint", nullable: true })
  estimatedDuration!: number | null;

  @Column({ type: "enum", enum: ["low", "normal", "high"], default: "normal" })
  priority!: "low" | "normal" | "high";

  // Progress tracking
  @Column({ name: "current_batch", type: "int", default: 0 })
  currentBatch!: number;

  @Column({ name: "total_batches", type: "int", default: 1 })
  totalBatches!: number;

  @Column({ name: "progress_percentage", type: "decimal", precision: 5, scale: 2, default: 0 })
  progressPercentage!: number;

  // Timestamps
  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @Column({ name: "started_at", type: "timestamp", nullable: true })
  startedAt!: Date | null;

  @Column({ name: "completed_at", type: "timestamp", nullable: true })
  completedAt!: Date | null;

  // Results and errors
  @Column({ type: "jsonb", nullable: true })
  result?: any;

  @Column({ type: "text", nullable: true })
  error?: string;

  @Column({ type: "jsonb", nullable: true })
  metadata!: {
    userEmail: string;
    userName: string;
    batchSize?: number;
    retryCount?: number;
    lastHeartbeat?: string;
    processingMethod?: "standard" | "batch";
    aiModel?: string;
    tokensUsed?: number;
  };

  // Auto-save results
  @Column({ name: "saved_analysis_id", nullable: true })
  savedAnalysisId?: string;

  @Column({ name: "notification_sent", type: "boolean", default: false })
  notificationSent!: boolean;

  // Computed properties
  get isActive(): boolean {
    return ["pending", "processing"].includes(this.status);
  }

  get processingTime(): number | null {
    if (!this.startedAt) return null;
    const endTime = this.completedAt || new Date();
    return endTime.getTime() - this.startedAt.getTime();
  }

  get elapsedTime(): number | null {
    if (!this.startedAt) return null;
    return new Date().getTime() - this.startedAt.getTime();
  }
}