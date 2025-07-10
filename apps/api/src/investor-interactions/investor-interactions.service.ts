import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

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

// Defino las interfaces temporalmente
export class InvestorInteraction {
  id!: string;
  investorId!: string;
  companyProfileId!: string;
  interactionType!: InteractionType;
  subject?: string;
  message?: string;
  inquiryStatus?: InquiryStatus;
  response?: string;
  respondedAt?: Date;
  metadata?: any;
  createdAt!: Date;
  updatedAt!: Date;
}

export interface CreateInteractionDto {
  companyProfileId: string;
  interactionType: InteractionType;
  subject?: string;
  message?: string;
  metadata?: any;
}

export interface UpdateInteractionDto {
  response?: string;
  inquiryStatus?: InquiryStatus;
}

export interface InteractionFilters {
  companyProfileId?: string;
  investorId?: string;
  interactionType?: InteractionType;
  inquiryStatus?: InquiryStatus;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  offset?: number;
}

@Injectable()
export class InvestorInteractionsService {
  constructor() // Comentado temporalmente hasta que la entidad esté disponible
  // @InjectRepository(InvestorInteraction)
  // private investorInteractionRepository: Repository<InvestorInteraction>,
  {}

  async createInteraction(
    investorId: string,
    createDto: CreateInteractionDto
  ): Promise<InvestorInteraction> {
    // TODO: Implementar cuando las entidades estén disponibles
    throw new Error("Method not implemented");
  }

  async getInteractionsByInvestor(
    investorId: string,
    filters: InteractionFilters
  ): Promise<InvestorInteraction[]> {
    // TODO: Implementar cuando las entidades estén disponibles
    throw new Error("Method not implemented");
  }

  async getInteractionsByCompany(
    companyProfileId: string,
    filters: InteractionFilters
  ): Promise<InvestorInteraction[]> {
    // TODO: Implementar cuando las entidades estén disponibles
    throw new Error("Method not implemented");
  }

  async updateInteraction(
    id: string,
    updateDto: UpdateInteractionDto
  ): Promise<InvestorInteraction> {
    // TODO: Implementar cuando las entidades estén disponibles
    throw new Error("Method not implemented");
  }

  async respondToInquiry(
    interactionId: string,
    response: string,
    responderId: string
  ): Promise<InvestorInteraction> {
    // TODO: Implementar cuando las entidades estén disponibles
    throw new Error("Method not implemented");
  }
}
