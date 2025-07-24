export enum KPIType {
  TAXONOMY_ALIGNMENT = 'taxonomy_alignment',
  SUSTAINABLE_TURNOVER = 'sustainable_turnover',
  SUSTAINABLE_CAPEX = 'sustainable_capex',
  SUSTAINABLE_OPEX = 'sustainable_opex',
  SUSTAINABLE_REVENUE_RATIO = 'sustainable_revenue_ratio',
  LABOR_LITIGATION_RATIO = 'labor_litigation_ratio',
  ENVIRONMENTAL_LITIGATION_RATIO = 'environmental_litigation_ratio',
  PORTFOLIO_ESG_SCORE = 'portfolio_esg_score',
  SECTOR_DIVERSIFICATION = 'sector_diversification',
  GEOGRAPHIC_DIVERSIFICATION = 'geographic_diversification',
  RISK_LEVEL = 'risk_level',
}

export enum PortfolioVisibility {
  PRIVATE = 'private',
  PUBLIC = 'public',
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