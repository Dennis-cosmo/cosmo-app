import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from "typeorm";
import { User } from "./user.entity";

@Entity("ifrs_reports")
export class IFRSReport {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  companyId!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "company_id" })
  company!: User;

  @Column()
  sector!: string;

  @Column()
  activity!: string;

  @Column({ type: 'date' })
  reportingPeriodStart!: Date;

  @Column({ type: 'date' })
  reportingPeriodEnd!: Date;

  @Column({ type: 'jsonb' })
  sustainabilityReport!: {
    governance: {
      description: string;
      processes: string;
      responsibilities: string;
      oversight: string;
    };
    strategy: {
      description: string;
      timeHorizons: string;
      risks: string;
      opportunities: string;
      impact: string;
    };
    riskManagement: {
      processes: string;
      integration: string;
      identification: string;
      prioritization: string;
    };
    metrics: {
      targets: string[];
      performance: Record<string, number>;
      methodologies: string;
    };
  };

  @Column({ type: 'jsonb' })
  climateReport!: {
    strategy: {
      transition: string;
      physicalRisks: string;
      opportunities: string;
      resilience: string;
    };
    riskManagement: {
      processes: string;
      integration: string;
      mitigation: string;
    };
    metrics: {
      emissions: {
        scope1: number;
        scope2: number;
        scope3: number;
      };
      targets: {
        shortTerm: string;
        mediumTerm: string;
        longTerm: string;
      };
    };
  };

  @Column({ type: 'jsonb', nullable: true })
  aiAnalysis!: {
    risks: {
      high: string[];
      medium: string[];
      low: string[];
    };
    opportunities: string[];
    recommendations: string[];
    complianceScore: number;
    sustainabilityScore: number;
  };

  @Column({ type: 'varchar', nullable: true })
  pdfUrl!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
