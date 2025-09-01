import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Organization } from "./organization.entity";
import { CompanyType } from "@cosmo/shared";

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

@Entity("company_profiles")
export class CompanyProfile {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id" })
  @Index()
  userId!: string;

  @ManyToOne("User")
  @JoinColumn({ name: "user_id" })
  user!: any;

  // Relación con organización
  @OneToOne(() => Organization, { nullable: true })
  @JoinColumn({ name: "organization_id" })
  organization?: Organization;

  // Estado de visibilidad
  @Column({
    type: "enum",
    enum: ProfileVisibilityStatus,
    default: ProfileVisibilityStatus.PRIVATE,
  })
  @Index()
  visibilityStatus!: ProfileVisibilityStatus;

  // Información básica de la empresa
  @Column({ type: "varchar" })
  companyName!: string;

  @Column({
    type: "enum",
    enum: CompanyType,
    default: CompanyType.PRIVATE,
  })
  @Index()
  companyType!: CompanyType;

  @Column({ type: "varchar", nullable: true })
  companyLegalName?: string;

  @Column({ type: "varchar", nullable: true })
  taxId?: string;

  @Column({ type: "varchar", nullable: true })
  industry?: string;

  @Column({ type: "varchar", nullable: true })
  companySize?: string;

  @Column({ type: "varchar", nullable: true })
  website?: string;

  @Column({ type: "varchar", nullable: true })
  country?: string;

  @Column({ type: "varchar", nullable: true })
  address?: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  // Información de contacto
  @Column({ type: "varchar", nullable: true })
  contactEmail?: string;

  @Column({ type: "varchar", nullable: true })
  contactPhone?: string;

  @Column({ type: "varchar", nullable: true })
  contactPerson?: string;

  @Column({ type: "varchar", nullable: true })
  contactPosition?: string;

  // Métricas de sostenibilidad
  @Column({
    type: "enum",
    enum: SustainabilityMaturityLevel,
    default: SustainabilityMaturityLevel.BEGINNER,
  })
  sustainabilityMaturityLevel!: SustainabilityMaturityLevel;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  overallSustainabilityScore?: number; // Score del último análisis

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  globalAverageSustainabilityScore?: number; // Promedio de todos los análisis

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  totalGreenInvestment?: number;

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  annualRevenue?: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  carbonFootprint?: number; // tCO2e

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  energyConsumption?: number; // MWh

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  waterConsumption?: number; // m³

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  wasteReductionPercentage?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  renewableEnergyPercentage?: number;

  // Certificaciones y metas
  @Column({ type: "simple-array", nullable: true })
  certifications?: string[];

  @Column({ type: "simple-array", nullable: true })
  sustainabilityGoals?: string[];

  @Column({ type: "varchar", nullable: true })
  sustainabilityBudgetRange?: string;

  @Column({ type: "text", nullable: true })
  sustainabilityNotes?: string;

  // Alineación con taxonomía EU (legacy - mantener para compatibilidad)
  @Column({ type: "simple-array", nullable: true })
  euTaxonomySectorIds?: number[];

  @Column({ type: "simple-array", nullable: true })
  euTaxonomySectorNames?: string[];

  @Column({ type: "jsonb", nullable: true })
  euTaxonomyActivities?: any[];

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  taxonomyAlignmentPercentage?: number;

  // Nuevos campos para taxonomías multi-país
  @Column({ type: "jsonb", nullable: true })
  taxonomyData?: any; // Datos de taxonomías por país en formato JSONB

  @Column({ type: "jsonb", nullable: true })
  multiCountryTaxonomies?: any; // Configuración de taxonomías multi-país

  @Column({ type: "varchar", length: 2, default: "EU", nullable: true })
  primaryTaxonomyCountry?: string; // País principal para análisis de taxonomía

  // Análisis más reciente
  @Column({ name: "latest_analysis_id", nullable: true })
  latestAnalysisId?: string;

  @Column({ name: "latest_analysis_date", type: "timestamp", nullable: true })
  @Index()
  latestAnalysisDate?: Date;

  @Column({ type: "integer", nullable: true })
  totalAnalysesCompleted?: number;

  // Información financiera (rangos para privacidad)
  @Column({ type: "varchar", nullable: true })
  revenueRange?: string; // "1M-5M", "5M-10M", etc.

  @Column({ type: "varchar", nullable: true })
  fundingStage?: string; // "seed", "series-a", "series-b", etc.

  @Column({ type: "varchar", nullable: true })
  investmentNeed?: string; // "0-1M", "1M-5M", etc.

  @Column({ type: "simple-array", nullable: true })
  investmentPurpose?: string[]; // ["expansion", "sustainability", "technology"]

  // === NUEVOS CAMPOS FINANCIEROS ===

  // Información financiera detallada
  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  totalAssets?: number; // Activos totales

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  totalLiabilities?: number; // Pasivos totales

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  equity?: number; // Patrimonio neto

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  ebitda?: number; // EBITDA

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  operatingCashFlow?: number; // Flujo de caja operativo

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  freeCashFlow?: number; // Flujo de caja libre

  // Métricas de sostenibilidad financiera
  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  sustainableRevenueRatio?: number; // % de ingresos sostenibles

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  sustainableTurnover?: number; // Facturación sostenible

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  sustainableCapex?: number; // Gastos de capital sostenibles

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  sustainableOpex?: number; // Gastos operativos sostenibles

  // Información de financiamiento verde
  @Column({ type: "simple-array", nullable: true })
  greenFinancingInstruments?: string[]; // ["green_bonds", "sustainability_linked_loans", "green_credits"]

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  totalGreenFinancing?: number; // Financiamiento verde total

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  greenFinancingRatio?: number; // % de financiamiento verde

  // Información de inversores y stakeholders
  @Column({ type: "simple-array", nullable: true })
  investorTypes?: string[]; // ["venture_capital", "private_equity", "impact_investors", "banks"]

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  totalFundingRaised?: number; // Total de financiamiento recaudado

  @Column({ type: "varchar", nullable: true })
  lastFundingRound?: string; // Última ronda de financiamiento

  @Column({ type: "decimal", precision: 18, scale: 2, nullable: true })
  lastFundingAmount?: number; // Monto de la última ronda

  // Métricas de riesgo ESG
  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  esgRiskScore?: number; // Puntuación de riesgo ESG

  @Column({ type: "simple-array", nullable: true })
  esgRiskFactors?: string[]; // Factores de riesgo ESG identificados

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  climateRiskScore?: number; // Puntuación de riesgo climático

  // Información de reporting y compliance
  @Column({ type: "simple-array", nullable: true })
  reportingFrameworks?: string[]; // ["GRI", "SASB", "TCFD", "CDP"]

  @Column({ type: "boolean", default: false })
  hasEsgReport?: boolean; // Tiene reporte ESG

  @Column({ type: "boolean", default: false })
  hasCarbonDisclosure?: boolean; // Tiene divulgación de carbono

  @Column({ type: "boolean", default: false })
  hasSustainabilityAudit?: boolean; // Tiene auditoría de sostenibilidad

  // === CAMPOS ESG ===

  // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===

  // Biodiversity
  @Column({
    name: "biodiversity_sensitive_areas",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
  })
  biodiversitySensitiveAreas?: number; // km²

  @Column({
    name: "emissions_to_water",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
  })
  @Index()
  emissionsToWater?: number; // tons

  @Column({
    name: "hazardous_waste_ratio",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  @Index()
  hazardousWasteRatio?: number; // %

  @Column({
    name: "emissions_of_air_pollutants",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
  })
  emissionsOfAirPollutants?: number; // tons

  @Column({
    name: "proportion_recycled_materials",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  proportionRecycledMaterials?: number; // %

  // === CAMPOS SOCIALES (SOCIAL) ===

  // Occupational Health & Safety
  @Column({ name: "work_related_accidents", type: "integer", nullable: true })
  @Index()
  workRelatedAccidents?: number;

  @Column({ name: "days_lost_to_injuries", type: "integer", nullable: true })
  daysLostToInjuries?: number;

  // Diversity, Equity & Inclusion
  @Column({
    name: "diverse_supplier_spending",
    type: "decimal",
    precision: 15,
    scale: 2,
    nullable: true,
  })
  diverseSupplierSpending?: number; // USD

  @Column({
    name: "incidents_of_discrimination",
    type: "integer",
    nullable: true,
  })
  incidentsOfDiscrimination?: number;

  @Column({
    name: "gender_pay_gap",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  @Index()
  genderPayGap?: number; // %

  @Column({
    name: "women_in_executive_level",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  @Index()
  womenInExecutiveLevel?: number; // %

  // Just Transition
  @Column({ name: "employees_in_reskilling", type: "integer", nullable: true })
  employeesInReskilling?: number;

  @Column({
    name: "investments_in_repurposing",
    type: "decimal",
    precision: 15,
    scale: 2,
    nullable: true,
  })
  investmentsInRepurposing?: number; // USD

  // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===

  // Business Ethics
  @Column({
    name: "earnings_in_non_cooperative_tax_jurisdictions",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  earningsInNonCooperativeTaxJurisdictions?: number; // %

  @Column({
    name: "collective_bargaining_agreements",
    type: "boolean",
    default: false,
  })
  @Index()
  collectiveBargainingAgreements?: boolean;

  @Column({
    name: "grievance_handling_mechanism",
    type: "boolean",
    default: false,
  })
  grievanceHandlingMechanism?: boolean;

  @Column({ name: "whistleblower_protection", type: "boolean", default: false })
  @Index()
  whistleblowerProtection?: boolean;

  // Value Chain
  @Column({ name: "supplier_code_of_conduct", type: "boolean", default: false })
  @Index()
  supplierCodeOfConduct?: boolean;

  @Column({
    name: "investments_violating_oecd_guidelines",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  investmentsViolatingOecdGuidelines?: number; // %

  @Column({
    name: "investments_without_accident_prevention",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  investmentsWithoutAccidentPrevention?: number; // %

  // === CAMPOS ESG GENERALES ===

  @Column({
    name: "overall_esg_score",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  @Index()
  overallESGScore?: number; // Puntuación ESG general (0-100)

  @Column({ name: "last_esg_assessment", type: "timestamp", nullable: true })
  lastESGAssessment?: Date; // Fecha de la última evaluación ESG

  // Metadatos del perfil
  @Column({
    name: "profile_completion_percentage",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  profileCompletionPercentage?: number;

  @Column({ name: "last_updated_by_user", type: "timestamp", nullable: true })
  lastUpdatedByUser?: Date;

  @Column({ name: "approval_requested_at", type: "timestamp", nullable: true })
  approvalRequestedAt?: Date;

  @Column({ name: "approved_at", type: "timestamp", nullable: true })
  approvedAt?: Date;

  @Column({ name: "views_count", type: "integer", default: 0 })
  viewsCount!: number;

  @Column({ name: "inquiries_count", type: "integer", default: 0 })
  inquiriesCount!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  // Método estático para calcular la completitud del perfil (usado desde cualquier lugar)
  static calculateProfileCompleteness(profileData: any): number {
    const requiredFields = [
      "companyName",
      "companyType",
      "industry",
      "companySize",
      "country",
      "description",
      "contactEmail",
      "contactPerson",
      "sustainabilityMaturityLevel",
      "revenueRange",
      "fundingStage",
      // Nuevos campos financieros requeridos
      "annualRevenue",
      "totalAssets",
      "sustainableRevenueRatio",
      "greenFinancingInstruments",
    ];

    const optionalFields = [
      "companyLegalName",
      "website",
      "address",
      "contactPhone",
      "contactPosition",
      "sustainabilityBudgetRange",
      "sustainabilityNotes",
      "investmentNeed",
      "investmentPurpose",
      // Nuevos campos financieros opcionales
      "totalGreenInvestment",
      "ebitda",
      "operatingCashFlow",
      "freeCashFlow",
      "sustainableTurnover",
      "sustainableCapex",
      "sustainableOpex",
      "totalGreenFinancing",
      "greenFinancingRatio",
      "investorTypes",
      "totalFundingRaised",
      "lastFundingRound",
      "lastFundingAmount",
      "esgRiskScore",
      "esgRiskFactors",
      "climateRiskScore",
      "reportingFrameworks",
      "hasEsgReport",
      "hasCarbonDisclosure",
      "hasSustainabilityAudit",
      // Campos ESG
      "biodiversitySensitiveAreas",
      "emissionsToWater",
      "hazardousWasteRatio",
      "emissionsOfAirPollutants",
      "proportionRecycledMaterials",
      "workRelatedAccidents",
      "daysLostToInjuries",
      "diverseSupplierSpending",
      "incidentsOfDiscrimination",
      "genderPayGap",
      "womenInExecutiveLevel",
      "employeesInReskilling",
      "investmentsInRepurposing",
      "earningsInNonCooperativeTaxJurisdictions",
      "collectiveBargainingAgreements",
      "grievanceHandlingMechanism",
      "whistleblowerProtection",
      "supplierCodeOfConduct",
      "investmentsViolatingOecdGuidelines",
      "investmentsWithoutAccidentPrevention",
      "overallESGScore",
      "lastESGAssessment",
      "overallSustainabilityScore",
      "carbonFootprint",
      "taxonomyAlignmentPercentage",
    ];

    let completedRequiredFields = 0;
    let completedOptionalFields = 0;

    // Contar campos requeridos completados
    requiredFields.forEach((field) => {
      const value = profileData[field];
      if (value !== null && value !== undefined && value !== "") {
        completedRequiredFields += 1;
      }
    });

    // Contar campos opcionales completados
    optionalFields.forEach((field) => {
      const value = profileData[field];
      if (value !== null && value !== undefined && value !== "") {
        completedOptionalFields += 1;
      }
    });

    // Si no todos los campos requeridos están completos, max 95%
    if (completedRequiredFields < requiredFields.length) {
      const requiredPercentage =
        (completedRequiredFields / requiredFields.length) * 95;
      const optionalBonus =
        (completedOptionalFields / optionalFields.length) * 5;
      return Math.round(requiredPercentage + optionalBonus);
    }

    // Si todos los campos requeridos están completos, calcular hasta 100%
    const basePercentage = 90; // 90% por campos requeridos
    const optionalBonus =
      (completedOptionalFields / optionalFields.length) * 10; // 10% por opcionales

    return Math.round(basePercentage + optionalBonus);
  }

  // Método de instancia que usa el método estático
  calculateProfileCompleteness(): number {
    console.log(`🔍 Calculando completitud para perfil ${this.id}`);
    const percentage = CompanyProfile.calculateProfileCompleteness(this);
    console.log(`📊 Porcentaje de completitud: ${percentage}%`);
    return percentage;
  }

  // Método para verificar si el perfil tiene los datos mínimos para Portfolio Builder
  hasPortfolioBuilderData(): boolean {
    // Verificar que tenga los campos críticos para Portfolio Builder
    const hasBasicInfo = !!(this.companyName && this.industry && this.country);
    const hasFinancialData = !!(
      this.sustainableTurnover &&
      this.sustainableCapex &&
      this.sustainableOpex
    );
    const hasESGData = !!(
      this.overallESGScore && this.taxonomyAlignmentPercentage
    );
    const isVisible = this.visibilityStatus === ProfileVisibilityStatus.VISIBLE;

    return hasBasicInfo && hasFinancialData && hasESGData && isVisible;
  }

  // Método para obtener métricas consolidadas para Portfolio Builder
  getPortfolioBuilderMetrics() {
    return {
      // Métricas financieras
      sustainableTurnover: this.sustainableTurnover || 0,
      sustainableCapex: this.sustainableCapex || 0,
      sustainableOpex: this.sustainableOpex || 0,
      ebitda: this.ebitda || 0,
      annualRevenue: this.annualRevenue || 0,

      // Métricas ESG
      overallESGScore: this.overallESGScore || 0,
      taxonomyAlignmentPercentage: this.taxonomyAlignmentPercentage || 0,
      esgRiskScore: this.esgRiskScore || 50, // Default 50 si no hay datos
      climateRiskScore: this.climateRiskScore || 50,

      // Métricas de sostenibilidad
      totalGreenInvestment: this.totalGreenInvestment || 0,
      sustainableRevenueRatio: this.sustainableRevenueRatio || 0,
      greenFinancingRatio: this.greenFinancingRatio || 0,

      // Información básica
      companyName: this.companyName,
      industry: this.industry,
      country: this.country,
      description: this.description,

      // Completitud - usar el valor guardado si existe, sino calcular
      profileCompleteness:
        this.profileCompletionPercentage ?? this.calculateProfileCompleteness(),
      hasPortfolioData: this.hasPortfolioBuilderData(),
    };
  }
}
