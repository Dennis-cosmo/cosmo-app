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

export interface InvestorInteraction {
  id: string;
  investorId: string;
  companyProfileId: string;
  interactionType: InteractionType;
  subject?: string;
  message?: string;
  inquiryStatus?: InquiryStatus;
  response?: string;
  respondedAt?: Date;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInteractionDTO {
  companyProfileId: string;
  interactionType: InteractionType;
  subject?: string;
  message?: string;
  metadata?: any;
}

export interface UpdateInteractionDTO {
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

export interface InteractionListResponse {
  interactions: InvestorInteraction[];
  total: number;
  hasMore: boolean;
}
