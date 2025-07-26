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

@Entity("sustainability_analysis_results")
export class SustainabilityAnalysisResult {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  @Index()
  userId!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user!: User;

  @Column({ name: "analysis_date", type: "timestamp", default: () => "NOW()" })
  @Index()
  analysisDate!: Date;

  @Column({ name: "total_expenses_analyzed", type: "integer" })
  totalExpensesAnalyzed!: number;

  @Column({
    name: "total_amount_analyzed",
    type: "decimal",
    precision: 15,
    scale: 2,
  })
  totalAmountAnalyzed!: number;

  @Column({ length: 3, default: "EUR" })
  currency!: string;

  @Column({ name: "activities_analysis", type: "jsonb" })
  activitiesAnalysis!: ActivityAnalysisResult[];

  // Score global de sostenibilidad calculado para este análisis
  @Column({
    name: "overall_sustainability_score",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  overallSustainabilityScore?: number;

  // Nuevos campos para taxonomías multi-país
  @Column({ name: "taxonomy_country", type: "varchar", length: 2, default: "EU", nullable: true })
  taxonomyCountry?: string; // País de la taxonomía utilizada en el análisis

  @Column({ name: "taxonomy_source", type: "varchar", length: 50, default: "eu-taxonomy", nullable: true })
  taxonomySource?: string; // Fuente de la taxonomía (eu-taxonomy, co-taxonomy, etc.)

  @Column({ name: "multi_country_analysis", type: "jsonb", nullable: true })
  multiCountryAnalysis?: any; // Análisis de sostenibilidad por país

  @Column({ name: "ai_model", length: 100, nullable: true })
  aiModel?: string;

  @Column({ name: "processing_time_ms", type: "bigint", nullable: true })
  processingTimeMs?: number;

  @Column({ name: "tokens_used", type: "integer", nullable: true })
  tokensUsed?: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}

/**
 * Interfaz para los resultados de análisis por actividad económica
 */
export interface ActivityAnalysisResult {
  activityId: string;
  activityName: string;
  activityCode?: string;
  sectorName?: string;

  // Métricas financieras
  opex: number;
  capex: number;
  turnover: number;

  // Indicadores DNSH (Do Not Significant Harm) como porcentajes 0-100
  dnshIndicators: {
    climateChangeMitigation: number;
    climateChangeAdaptation: number;
    circularEconomy: number;
    water: number;
    pollution: number;
    biodiversity: number;
  };

  // Datos de soporte
  sustainableExpenses: any[];
  nonSustainableExpenses: any[];
  sustainableTotal: number;
  nonSustainableTotal: number;
  sustainablePercentage: number;
  recommendations: string[];
}
