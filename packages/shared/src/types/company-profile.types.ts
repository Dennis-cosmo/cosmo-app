export enum ProfileVisibilityStatus {
  PRIVATE = "private",
  VISIBLE = "visible",
  PENDING_APPROVAL = "pending_approval",
}

export enum SustainabilityMaturityLevel {
  BEGINNER = "beginner",
  DEVELOPING = "developing",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
  LEADER = "leader",
}

export interface CompanyProfile {
  id: string;
  userId: string;
  visibilityStatus: ProfileVisibilityStatus;

  // Información básica de la empresa
  companyName: string;
  companyLegalName?: string;
  taxId?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  country?: string;
  address?: string;
  description?: string;

  // Información de contacto
  contactEmail?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPosition?: string;

  // Métricas de sostenibilidad
  sustainabilityMaturityLevel: SustainabilityMaturityLevel;
  overallSustainabilityScore?: number;
  totalGreenInvestment?: number;
  annualRevenue?: number;
  carbonFootprint?: number;
  energyConsumption?: number;
  waterConsumption?: number;
  wasteReductionPercentage?: number;
  renewableEnergyPercentage?: number;

  // Certificaciones y metas
  certifications?: string[];
  sustainabilityGoals?: string[];
  sustainabilityBudgetRange?: string;
  sustainabilityNotes?: string;

  // Alineación con taxonomía EU
  euTaxonomySectorIds?: number[];
  euTaxonomySectorNames?: string[];
  euTaxonomyActivities?: any[];
  taxonomyAlignmentPercentage?: number;

  // Análisis más reciente
  latestAnalysisId?: string;
  latestAnalysisDate?: Date;
  totalAnalysesCompleted?: number;

  // Información financiera (rangos)
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  investmentPurpose?: string[];

  // === NUEVOS CAMPOS FINANCIEROS ===

  // Información financiera detallada
  totalAssets?: number;
  totalLiabilities?: number;
  equity?: number;
  ebitda?: number;
  operatingCashFlow?: number;
  freeCashFlow?: number;

  // Métricas de sostenibilidad financiera
  sustainableRevenueRatio?: number;
  sustainableTurnover?: number;
  sustainableCapex?: number;
  sustainableOpex?: number;

  // Información de financiamiento verde
  greenFinancingInstruments?: string[];
  totalGreenFinancing?: number;
  greenFinancingRatio?: number;

  // Información de inversores y stakeholders
  investorTypes?: string[];
  totalFundingRaised?: number;
  lastFundingRound?: string;
  lastFundingAmount?: number;

  // Métricas de riesgo ESG
  esgRiskScore?: number;
  esgRiskFactors?: string[];
  climateRiskScore?: number;

  // Información de reporting y compliance
  reportingFrameworks?: string[];
  hasEsgReport?: boolean;
  hasCarbonDisclosure?: boolean;
  hasSustainabilityAudit?: boolean;

  // Metadatos del perfil
  profileCompletionPercentage?: number;
  lastUpdatedByUser?: Date;
  approvalRequestedAt?: Date;
  approvedAt?: Date;
  viewsCount: number;
  inquiriesCount: number;

  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCompanyProfileDTO {
  companyName: string;
  companyLegalName?: string;
  taxId?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  country?: string;
  address?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPosition?: string;
  sustainabilityMaturityLevel?: SustainabilityMaturityLevel;
  sustainabilityBudgetRange?: string;
  sustainabilityNotes?: string;
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  investmentPurpose?: string[];
}

export interface UpdateCompanyProfileDTO {
  companyName?: string;
  companyLegalName?: string;
  taxId?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  country?: string;
  address?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPosition?: string;
  sustainabilityMaturityLevel?: SustainabilityMaturityLevel;
  sustainabilityBudgetRange?: string;
  sustainabilityNotes?: string;
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  investmentPurpose?: string[];
}

export interface RequestVisibilityDTO {
  requestMessage?: string;
}

export interface CompanyProfileFilters {
  industry?: string;
  companySize?: string;
  country?: string;
  sustainabilityMaturityLevel?: SustainabilityMaturityLevel;
  sustainabilityScoreMin?: number;
  sustainabilityScoreMax?: number;
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  certifications?: string[];
  taxonomyAlignment?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?:
    | "sustainability_score"
    | "views_count"
    | "created_at"
    | "latest_analysis_date";
  sortOrder?: "ASC" | "DESC";
}

export interface CompanyProfileListResponse {
  profiles: CompanyProfile[];
  total: number;
  hasMore: boolean;
}
