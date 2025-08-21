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

  // === KPIs BÁSICOS DEL PORTFOLIO ===
  COMPANIES_COUNT = "companies_count",
  TOTAL_WEIGHT = "total_weight",
  TOTAL_INVESTMENT = "total_investment",
  AVG_SUSTAINABILITY_SCORE = "avg_sustainability_score",
  AVG_TAXONOMY_ALIGNMENT = "avg_taxonomy_alignment",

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

  // === NUEVOS KPIs ESG ===

  // KPIs Environmental
  BIODIVERSITY_SENSITIVE_AREAS = "biodiversity_sensitive_areas",
  EMISSIONS_TO_WATER = "emissions_to_water",
  HAZARDOUS_WASTE_RATIO = "hazardous_waste_ratio",
  EMISSIONS_OF_AIR_POLLUTANTS = "emissions_of_air_pollutants",
  PROPORTION_RECYCLED_MATERIALS = "proportion_recycled_materials",

  // KPIs Social
  WORK_RELATED_ACCIDENTS = "work_related_accidents",
  DAYS_LOST_TO_INJURIES = "days_lost_to_injuries",
  DIVERSE_SUPPLIER_SPENDING = "diverse_supplier_spending",
  INCIDENTS_OF_DISCRIMINATION = "incidents_of_discrimination",
  GENDER_PAY_GAP = "gender_pay_gap",
  WOMEN_IN_EXECUTIVE_LEVEL = "women_in_executive_level",
  EMPLOYEES_IN_RESKILLING = "employees_in_reskilling",
  INVESTMENTS_IN_REPURPOSING = "investments_in_repurposing",

  // KPIs Governance
  EARNINGS_IN_NON_COOPERATIVE_TAX_JURISDICTIONS = "earnings_in_non_cooperative_tax_jurisdictions",
  COLLECTIVE_BARGAINING_AGREEMENTS = "collective_bargaining_agreements",
  GRIEVANCE_HANDLING_MECHANISM = "grievance_handling_mechanism",
  WHISTLEBLOWER_PROTECTION = "whistleblower_protection",
  SUPPLIER_CODE_OF_CONDUCT = "supplier_code_of_conduct",
  INVESTMENTS_VIOLATING_OECD_GUIDELINES = "investments_violating_oecd_guidelines",
  INVESTMENTS_WITHOUT_ACCIDENT_PREVENTION = "investments_without_accident_prevention",

  // KPIs agregados del portfolio ESG
  PORTFOLIO_ENVIRONMENTAL_SCORE = "portfolio_environmental_score",
  PORTFOLIO_SOCIAL_SCORE = "portfolio_social_score",
  PORTFOLIO_GOVERNANCE_SCORE = "portfolio_governance_score",
  PORTFOLIO_OVERALL_ESG_SCORE = "portfolio_overall_esg_score",
}

export enum PortfolioVisibility {
  PRIVATE = "private",
  PUBLIC = "public",
}

export enum RiskProfile {
  CONSERVATIVE = "conservative",
  MODERATE = "moderate",
  AGGRESSIVE = "aggressive",
}

export enum InvestmentStrategy {
  ESG_FOCUSED = "esg_focused",
  SUSTAINABLE_GROWTH = "sustainable_growth",
  IMPACT_INVESTING = "impact_investing",
  GREEN_TECH = "green_tech",
  DIVERSIFIED = "diversified",
}

export enum KPIPeriod {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly",
  QUARTERLY = "quarterly",
  YEARLY = "yearly",
}

export enum KPITrend {
  UP = "up",
  DOWN = "down",
  STABLE = "stable",
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  visibility: PortfolioVisibility;

  // === CAMPOS CRÍTICOS DE NEGOCIO ===
  totalInvestment?: number;
  targetReturn?: number;
  investmentStrategy?: InvestmentStrategy;
  riskProfile?: RiskProfile;
  targetDate?: Date;
  isActive?: boolean;
  benchmark?: string;

  // === CAMPOS DE AUDITORÍA ===
  createdBy?: string;
  updatedBy?: string;
  version?: number;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;

  portfolioCompanies: PortfolioCompany[];
  portfolioKPIs: PortfolioKPI[];
}

export interface PortfolioCompany {
  id: string;
  portfolioId: string;
  companyProfileId: string;
  weight: number;

  // === CAMPOS CRÍTICOS DE NEGOCIO ===
  investmentAmount?: number;
  entryDate?: Date;
  exitDate?: Date;
  entryReason?: string;
  exitReason?: string;
  isActive?: boolean;
  performance?: number;

  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  companyProfile?: CompanyProfile;
}

export interface PortfolioKPI {
  id: string;
  portfolioId: string;
  kpiType: KPIType;
  value: number;

  // === CAMPOS CRÍTICOS DE NEGOCIO ===
  targetValue?: number;
  previousValue?: number;
  period?: KPIPeriod;
  periodStart?: Date;
  periodEnd?: Date;
  trend?: KPITrend;
  isCustom?: boolean;

  unit?: string;
  formula?: string;
  explanation?: string;
  calculatedAt: Date;
  updatedAt: Date;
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

  // === NUEVOS CAMPOS ESG ===
  esgProfile?: any; // Perfil ESG completo
  esgKpis?: any[]; // KPIs ESG individuales
  overallESGScore?: number; // Puntuación ESG general (0-100)
  lastESGAssessment?: Date; // Fecha de la última evaluación ESG
}

// Estrategia de cálculo de pesos
export enum WeightCalculationStrategy {
  FIXED = "fixed", // Pesos fijos (no se recalculan)
  DYNAMIC = "dynamic", // Se recalculan automáticamente
  HYBRID = "hybrid", // Fijos pero con opción de recalcular
}

// DTOs para creación y actualización
export interface CreatePortfolioDto {
  name: string;
  description?: string;
  visibility?: PortfolioVisibility;
  companies: {
    companyProfileId: string;
    weight: number;
    investmentAmount?: number;
    entryDate?: Date;
    exitDate?: Date;
    entryReason?: string;
    exitReason?: string;
    isActive?: boolean;
    performance?: number;
    notes?: string;
  }[];
  weightMethod?: "all" | "equal" | "market_cap" | "risk_adjusted" | "esg_score";
  weightStrategy?: WeightCalculationStrategy;
  
  // === NUEVOS CAMPOS DE NEGOCIO ===
  totalInvestment?: number;
  targetReturn?: number;
  investmentStrategy?: InvestmentStrategy;
  riskProfile?: RiskProfile;
  targetDate?: Date;
  benchmark?: string;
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
  minSustainableCapex?: number;
  maxSustainableCapex?: number;
  minSustainableOpex?: number;
  maxSustainableOpex?: number;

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

  // === NUEVOS FILTROS ESG ===

  // Filtros de puntuación ESG general
  minOverallESGScore?: number;
  maxOverallESGScore?: number;

  // Filtros Environmental
  minBiodiversitySensitiveAreas?: number;
  maxBiodiversitySensitiveAreas?: number;
  maxEmissionsToWater?: number;
  maxHazardousWasteRatio?: number;
  maxEmissionsOfAirPollutants?: number;
  minProportionRecycledMaterials?: number;
  maxProportionRecycledMaterials?: number;

  // Filtros Social
  maxWorkRelatedAccidents?: number;
  maxDaysLostToInjuries?: number;
  minDiverseSupplierSpending?: number;
  maxDiverseSupplierSpending?: number;
  maxIncidentsOfDiscrimination?: number;
  maxGenderPayGap?: number;
  minWomenInExecutiveLevel?: number;
  maxWomenInExecutiveLevel?: number;
  minEmployeesInReskilling?: number;
  maxEmployeesInReskilling?: number;
  minInvestmentsInRepurposing?: number;
  maxInvestmentsInRepurposing?: number;

  // Filtros Governance
  maxEarningsInNonCooperativeTaxJurisdictions?: number;
  hasCollectiveBargainingAgreements?: boolean;
  hasGrievanceHandlingMechanism?: boolean;
  hasWhistleblowerProtection?: boolean;
  hasSupplierCodeOfConduct?: boolean;
  maxInvestmentsViolatingOECDGuidelines?: number;
  maxInvestmentsWithoutAccidentPrevention?: number;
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
