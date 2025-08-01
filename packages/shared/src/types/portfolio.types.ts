export enum KPIType {
  // === KPIs EXISTENTES ===
  TAXONOMY_ALIGNMENT = "taxonomy_alignment",
  SUSTAINABLE_TURNOVER = "sustainable_turnover",
  SUSTAINABLE_CAPEX = "sustainable_capex",
  SUSTAINABLE_OPEX = "sustainable_opex",
  SUSTAINABLE_REVENUE_RATIO = "sustainable_revenue_ratio",
  LABOR_LITIGATION_RATIO = "labor_litigation_ratio",
  ENVIRONMENTAL_LITIGATION_RATIO = "environmental_litigation_ratio",
  PORTFOLIO_ESG_SCORE = "portfolio_esg_score",
  SECTOR_DIVERSIFICATION = "sector_diversification",
  GEOGRAPHIC_DIVERSIFICATION = "geographic_diversification",
  RISK_LEVEL = "risk_level",

  // === NUEVOS KPIs FINANCIEROS ===

  // KPIs financieros básicos
  REVENUE_GROWTH = "revenue_growth",
  PROFIT_MARGIN = "profit_margin",
  DEBT_TO_EQUITY = "debt_to_equity",
  CURRENT_RATIO = "current_ratio",

  // KPIs de sostenibilidad financiera
  SUSTAINABLE_CAPEX_RATIO = "sustainable_capex_ratio",
  SUSTAINABLE_OPEX_RATIO = "sustainable_opex_ratio",

  // KPIs de financiamiento verde
  GREEN_FINANCING_RATIO = "green_financing_ratio",
  GREEN_BOND_ALLOCATION = "green_bond_allocation",
  SUSTAINABILITY_LINKED_FINANCING = "sustainability_linked_financing",

  // KPIs de riesgo ESG
  ESG_RISK_SCORE = "esg_risk_score",
  CLIMATE_RISK_SCORE = "climate_risk_score",
  TRANSITION_RISK_SCORE = "transition_risk_score",

  // KPIs de impacto
  CARBON_INTENSITY = "carbon_intensity",
  ENERGY_EFFICIENCY = "energy_efficiency",
  WATER_EFFICIENCY = "water_efficiency",

  // KPIs agregados del portfolio financiero
  PORTFOLIO_FINANCIAL_PERFORMANCE = "portfolio_financial_performance",
  PORTFOLIO_ESG_PERFORMANCE = "portfolio_esg_performance",
  PORTFOLIO_GREEN_FINANCING_EXPOSURE = "portfolio_green_financing_exposure",
}

export enum PortfolioVisibility {
  PRIVATE = "private",
  PUBLIC = "public",
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  visibility: PortfolioVisibility;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
  portfolioCompanies: PortfolioCompany[];
  portfolioKPIs: PortfolioKPI[];
}

export interface PortfolioCompany {
  id: string;
  portfolioId: string;
  companyProfileId: string;
  weight: number; // Porcentaje del portfolio (0-100)
  notes?: string;
  createdAt: Date;
  companyProfile?: CompanyProfile;
}

export interface PortfolioKPI {
  id: string;
  portfolioId: string;
  kpiType: KPIType;
  value: number;
  unit?: string;
  formula?: string;
  explanation?: string;
  calculatedAt: Date;
}

export interface CompanyProfile {
  id: string;
  companyName: string;
  industry?: string;
  country?: string;
  overallSustainabilityScore?: number;
  taxonomyAlignmentPercentage?: number;
  totalGreenInvestment?: number;
  annualRevenue?: number;
  carbonFootprint?: number;
  energyConsumption?: number;
  waterConsumption?: number;
  euTaxonomySectorNames?: string[];
  sustainabilityMaturityLevel?: string;
  revenueRange?: string;
  fundingStage?: string;
  description?: string;
  website?: string;
  contactEmail?: string;
  contactPerson?: string;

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
}

// DTOs para creación y actualización
export interface CreatePortfolioDto {
  name: string;
  description?: string;
  visibility?: PortfolioVisibility;
  companies: {
    companyProfileId: string;
    weight: number;
    notes?: string;
  }[];
}

export interface UpdatePortfolioDto {
  name?: string;
  description?: string;
  visibility?: PortfolioVisibility;
  companies?: {
    companyProfileId: string;
    weight: number;
    notes?: string;
  }[];
}

export interface PortfolioFilters {
  sectors?: number[];
  countries?: string[];
  minScore?: number;
  maxScore?: number;
  minTaxonomyAlignment?: number;
  sustainabilityLevel?: string[];
  searchTerm?: string;

  // === NUEVOS FILTROS FINANCIEROS ===

  // Filtros de información financiera básica
  minAnnualRevenue?: number;
  maxAnnualRevenue?: number;
  minTotalAssets?: number;
  maxTotalAssets?: number;
  minEbitda?: number;
  maxEbitda?: number;

  // Filtros de sostenibilidad financiera
  minSustainableRevenueRatio?: number;
  maxSustainableRevenueRatio?: number;
  minSustainableTurnover?: number;
  maxSustainableTurnover?: number;

  // Filtros de financiamiento verde
  hasGreenFinancing?: boolean;
  greenFinancingInstruments?: string[];
  minGreenFinancingRatio?: number;
  maxGreenFinancingRatio?: number;
  minTotalGreenFinancing?: number;
  maxTotalGreenFinancing?: number;

  // Filtros de inversores
  investorTypes?: string[];
  minTotalFundingRaised?: number;
  maxTotalFundingRaised?: number;
  fundingStages?: string[];

  // Filtros de riesgo ESG
  maxEsgRiskScore?: number;
  maxClimateRiskScore?: number;
  esgRiskFactors?: string[];

  // Filtros de reporting y compliance
  hasEsgReport?: boolean;
  hasCarbonDisclosure?: boolean;
  hasSustainabilityAudit?: boolean;
  reportingFrameworks?: string[];
}

export interface PortfolioComparison {
  id: string;
  name: string;
  portfolios: Portfolio[];
  comparisonResults: ComparisonResult[];
  createdAt: Date;
}

export interface ComparisonResult {
  kpiType: KPIType;
  values: {
    portfolioId: string;
    portfolioName: string;
    value: number;
    unit?: string;
  }[];
  bestValue?: number;
  worstValue?: number;
  averageValue?: number;
}

// Tipos para clasificación del portfolio
export interface PortfolioClassification {
  sectorBreakdown: {
    sector: string;
    percentage: number;
    companies: string[];
  }[];
  geographicBreakdown: {
    country: string;
    percentage: number;
    companies: string[];
  }[];
  sustainabilityBreakdown: {
    level: string;
    percentage: number;
    companies: string[];
  }[];
}

// Tipos para contacto
export interface ContactTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
}

export interface ContactRequest {
  portfolioId: string;
  templateId: string;
  companies: string[];
  customMessage?: string;
}
