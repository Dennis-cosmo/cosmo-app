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
import { CompanyProfile } from "./company-profile.entity";

export enum InteractionType {
  VIEW = "view",
  INQUIRY = "inquiry",
  FOLLOW = "follow",
  CONTACT_REQUEST = "contact_request",
}

export enum InquiryStatus {
  PENDING = "pending",
  RESPONDED = "responded",
  CLOSED = "closed",
}

@Entity("investor_interactions")
export class InvestorInteraction {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // Inversionista que realiza la acción
  @Column({ name: "investor_id" })
  @Index()
  investorId!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "investor_id" })
  investor!: User;

  // Perfil de empresa objetivo
  @Column({ name: "company_profile_id" })
  @Index()
  companyProfileId!: string;

  @ManyToOne(() => CompanyProfile)
  @JoinColumn({ name: "company_profile_id" })
  companyProfile!: CompanyProfile;

  // Tipo de interacción
  @Column({
    type: "enum",
    enum: InteractionType,
  })
  @Index()
  interactionType!: InteractionType;

  // Datos específicos para consultas/inquiries
  @Column({ type: "varchar", nullable: true })
  subject?: string;

  @Column({ type: "text", nullable: true })
  message?: string;

  @Column({
    type: "enum",
    enum: InquiryStatus,
    nullable: true,
  })
  inquiryStatus?: InquiryStatus;

  @Column({ type: "text", nullable: true })
  response?: string;

  @Column({ name: "responded_at", type: "timestamp", nullable: true })
  respondedAt?: Date;

  // Metadatos
  @Column({ type: "jsonb", nullable: true })
  metadata?: any; // Para datos adicionales como contexto, fuente, etc.

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
