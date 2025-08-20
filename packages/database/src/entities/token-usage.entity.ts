import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { User } from "./user.entity";
import { SustainabilityAnalysisResult } from "./sustainability-analysis-result.entity";
import { SustainabilityJob } from "./sustainability-job.entity";

export type AiProviderType = "openai" | "deepseek";

@Entity("token_usage")
@Index(["userId", "createdAt"])
@Index(["aiProvider", "createdAt"])
@Index(["analysisResultId"])
@Index(["jobId"])
export class TokenUsage {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  userId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user!: User;

  @Column({ name: "analysis_result_id", nullable: true })
  analysisResultId?: string;

  @ManyToOne(() => SustainabilityAnalysisResult, { onDelete: "CASCADE" })
  @JoinColumn({ name: "analysis_result_id" })
  analysisResult?: SustainabilityAnalysisResult;

  @Column({ name: "job_id", nullable: true })
  jobId?: string;

  @ManyToOne(() => SustainabilityJob, { onDelete: "CASCADE" })
  @JoinColumn({ name: "job_id" })
  job?: SustainabilityJob;

  @Column({
    name: "ai_provider",
    type: "enum",
    enum: ["openai", "deepseek"],
  })
  aiProvider!: AiProviderType;

  @Column({ name: "ai_model", length: 100 })
  aiModel!: string;

  @Column({ name: "prompt_tokens", type: "integer" })
  promptTokens!: number;

  @Column({ name: "completion_tokens", type: "integer" })
  completionTokens!: number;

  @Column({ name: "total_tokens", type: "integer" })
  totalTokens!: number;

  @Column({ 
    name: "estimated_cost_usd", 
    type: "decimal", 
    precision: 10, 
    scale: 6,
    nullable: true 
  })
  estimatedCostUsd?: number;

  @Column({ name: "processing_time_ms", type: "bigint" })
  processingTimeMs!: number;

  @Column({ name: "operation_type", length: 100 })
  operationType!: string; // "expense_classification", "sustainability_analysis", "batch_analysis", etc.

  @Column({ type: "jsonb", nullable: true })
  metadata?: {
    batchSize?: number;
    expenseCount?: number;
    retryCount?: number;
    requestId?: string;
    [key: string]: any;
  };

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  // Computed properties
  get costPerToken(): number | null {
    if (!this.estimatedCostUsd || this.totalTokens === 0) return null;
    return this.estimatedCostUsd / this.totalTokens;
  }

  get tokensPerSecond(): number | null {
    if (this.processingTimeMs === 0) return null;
    return this.totalTokens / (this.processingTimeMs / 1000);
  }
}