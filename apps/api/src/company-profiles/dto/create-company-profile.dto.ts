import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsUrl,
  IsNumber,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { SustainabilityMaturityLevel, CompanyType } from "@cosmo/shared";

export class EconomicActivityDto {
  @IsNumber({}, { message: "El ID de la actividad debe ser un número" })
  id!: number;

  @IsString({
    message: "El nombre de la actividad debe ser una cadena de texto",
  })
  name!: string;

  @IsOptional()
  @IsArray({ message: "Los códigos NACE deben ser un array" })
  naceCodes?: string[];

  @IsNumber({}, { message: "El ID del sector debe ser un número" })
  sectorId!: number;

  @IsOptional()
  @IsString({ message: "El nombre del sector debe ser una cadena de texto" })
  sectorName?: string;
}

export class CreateCompanyProfileDto {
  // Información básica de la empresa
  @IsString({ message: "El nombre de la empresa debe ser texto" })
  @IsOptional()
  companyName?: string;

  @IsEnum(CompanyType, {
    message: "El tipo de empresa debe ser válido",
  })
  @IsOptional()
  companyType?: CompanyType;

  @IsString({ message: "El nombre legal debe ser texto" })
  @IsOptional()
  companyLegalName?: string;

  @IsString({ message: "El ID fiscal debe ser texto" })
  @IsOptional()
  taxId?: string;

  @IsString({ message: "La industria debe ser texto" })
  @IsOptional()
  industry?: string;

  @IsString({ message: "El tamaño de la empresa debe ser texto" })
  @IsOptional()
  companySize?: string;

  @IsUrl({}, { message: "El sitio web debe ser una URL válida" })
  @IsOptional()
  website?: string;

  @IsString({ message: "El país debe ser texto" })
  @IsOptional()
  country?: string;

  @IsString({ message: "La dirección debe ser texto" })
  @IsOptional()
  address?: string;

  @IsString({ message: "La descripción debe ser texto" })
  @IsOptional()
  description?: string;

  // Información de contacto
  @IsString({ message: "El email de contacto debe ser texto" })
  @IsOptional()
  contactEmail?: string;

  @IsString({ message: "El teléfono de contacto debe ser texto" })
  @IsOptional()
  contactPhone?: string;

  @IsString({ message: "La persona de contacto debe ser texto" })
  @IsOptional()
  contactPerson?: string;

  @IsString({ message: "El cargo de contacto debe ser texto" })
  @IsOptional()
  contactPosition?: string;

  // Información de sostenibilidad
  @IsEnum(SustainabilityMaturityLevel, {
    message: "El nivel de sostenibilidad debe ser válido",
  })
  @IsOptional()
  sustainabilityMaturityLevel?: SustainabilityMaturityLevel;

  @IsNumber(
    {},
    { message: "La puntuación de sostenibilidad debe ser un número" }
  )
  @IsOptional()
  overallSustainabilityScore?: number;

  @IsNumber({}, { message: "La inversión verde total debe ser un número" })
  @IsOptional()
  totalGreenInvestment?: number;

  @IsNumber({}, { message: "Los ingresos anuales deben ser un número" })
  @IsOptional()
  annualRevenue?: number;

  @IsNumber({}, { message: "La huella de carbono debe ser un número" })
  @IsOptional()
  carbonFootprint?: number;

  @IsNumber({}, { message: "El consumo de energía debe ser un número" })
  @IsOptional()
  energyConsumption?: number;

  @IsNumber({}, { message: "El consumo de agua debe ser un número" })
  @IsOptional()
  waterConsumption?: number;

  @IsNumber(
    {},
    { message: "El porcentaje de reducción de residuos debe ser un número" }
  )
  @IsOptional()
  wasteReductionPercentage?: number;

  @IsNumber(
    {},
    { message: "El porcentaje de energía renovable debe ser un número" }
  )
  @IsOptional()
  renewableEnergyPercentage?: number;

  // Certificaciones y metas
  @IsArray({ message: "Las certificaciones deben ser un array" })
  @IsOptional()
  certifications?: string[];

  @IsArray({ message: "Los objetivos de sostenibilidad deben ser un array" })
  @IsOptional()
  sustainabilityGoals?: string[];

  @IsString({ message: "El rango de presupuesto debe ser texto" })
  @IsOptional()
  sustainabilityBudgetRange?: string;

  @IsString({ message: "Las notas de sostenibilidad deben ser texto" })
  @IsOptional()
  sustainabilityNotes?: string;

  // Alineación con taxonomía EU
  @IsArray({ message: "Los IDs de sectores deben ser un array" })
  @IsOptional()
  euTaxonomySectorIds?: number[];

  @IsArray({ message: "Los nombres de sectores deben ser un array" })
  @IsOptional()
  euTaxonomySectorNames?: string[];

  @IsArray({ message: "Las actividades económicas deben ser un array" })
  @ValidateNested({ each: true })
  @Type(() => EconomicActivityDto)
  @IsOptional()
  euTaxonomyActivities?: EconomicActivityDto[];

  @IsNumber({}, { message: "El porcentaje de alineación debe ser un número" })
  @IsOptional()
  taxonomyAlignmentPercentage?: number;

  // Información financiera
  @IsString({ message: "El rango de ingresos debe ser texto" })
  @IsOptional()
  revenueRange?: string;

  @IsString({ message: "La etapa de financiación debe ser texto" })
  @IsOptional()
  fundingStage?: string;

  @IsString({ message: "La necesidad de inversión debe ser texto" })
  @IsOptional()
  investmentNeed?: string;

  @IsArray({ message: "Los propósitos de inversión deben ser un array" })
  @IsOptional()
  investmentPurpose?: string[]; // ["expansion", "sustainability", "technology"]

  // === NUEVOS CAMPOS FINANCIEROS ===

  // Información financiera detallada
  @IsNumber({}, { message: "Los activos totales deben ser un número" })
  @IsOptional()
  totalAssets?: number;

  @IsNumber({}, { message: "Los pasivos totales deben ser un número" })
  @IsOptional()
  totalLiabilities?: number;

  @IsNumber({}, { message: "El patrimonio neto debe ser un número" })
  @IsOptional()
  equity?: number;

  @IsNumber({}, { message: "El EBITDA debe ser un número" })
  @IsOptional()
  ebitda?: number;

  @IsNumber({}, { message: "El flujo de caja operativo debe ser un número" })
  @IsOptional()
  operatingCashFlow?: number;

  @IsNumber({}, { message: "El flujo de caja libre debe ser un número" })
  @IsOptional()
  freeCashFlow?: number;

  // Métricas de sostenibilidad financiera
  @IsNumber(
    {},
    { message: "El ratio de ingresos sostenibles debe ser un número" }
  )
  @IsOptional()
  sustainableRevenueRatio?: number;

  @IsNumber({}, { message: "La facturación sostenible debe ser un número" })
  @IsOptional()
  sustainableTurnover?: number;

  @IsNumber(
    {},
    { message: "Los gastos de capital sostenibles deben ser un número" }
  )
  @IsOptional()
  sustainableCapex?: number;

  @IsNumber(
    {},
    { message: "Los gastos operativos sostenibles deben ser un número" }
  )
  @IsOptional()
  sustainableOpex?: number;

  // Información de financiamiento verde
  @IsArray({
    message: "Los instrumentos de financiamiento verde deben ser un array",
  })
  @IsOptional()
  greenFinancingInstruments?: string[];

  @IsNumber({}, { message: "El financiamiento verde total debe ser un número" })
  @IsOptional()
  totalGreenFinancing?: number;

  @IsNumber(
    {},
    { message: "El ratio de financiamiento verde debe ser un número" }
  )
  @IsOptional()
  greenFinancingRatio?: number;

  // Información de inversores y stakeholders
  @IsArray({ message: "Los tipos de inversores deben ser un array" })
  @IsOptional()
  investorTypes?: string[];

  @IsNumber(
    {},
    { message: "El total de financiamiento recaudado debe ser un número" }
  )
  @IsOptional()
  totalFundingRaised?: number;

  @IsString({ message: "La última ronda de financiamiento debe ser texto" })
  @IsOptional()
  lastFundingRound?: string;

  @IsNumber({}, { message: "El monto de la última ronda debe ser un número" })
  @IsOptional()
  lastFundingAmount?: number;

  // Métricas de riesgo ESG
  @IsNumber({}, { message: "La puntuación de riesgo ESG debe ser un número" })
  @IsOptional()
  esgRiskScore?: number;

  @IsArray({ message: "Los factores de riesgo ESG deben ser un array" })
  @IsOptional()
  esgRiskFactors?: string[];

  @IsNumber(
    {},
    { message: "La puntuación de riesgo climático debe ser un número" }
  )
  @IsOptional()
  climateRiskScore?: number;

  // Información de reporting y compliance
  @IsArray({ message: "Los frameworks de reporting deben ser un array" })
  @IsOptional()
  reportingFrameworks?: string[];

  @IsOptional()
  hasEsgReport?: boolean;

  @IsOptional()
  hasCarbonDisclosure?: boolean;

  @IsOptional()
  hasSustainabilityAudit?: boolean;

  // === CAMPOS ESG COMO COLUMNAS INDEPENDIENTES ===

  // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===

  // Biodiversity
  @IsOptional()
  @IsNumber(
    {},
    { message: "Las áreas sensibles de biodiversidad deben ser un número" }
  )
  biodiversitySensitiveAreas?: number; // km²

  @IsOptional()
  @IsNumber({}, { message: "Las emisiones al agua deben ser un número" })
  emissionsToWater?: number; // tons

  @IsOptional()
  @IsNumber(
    {},
    { message: "El ratio de residuos peligrosos debe ser un número" }
  )
  hazardousWasteRatio?: number; // %

  @IsOptional()
  @IsNumber(
    {},
    { message: "Las emisiones de contaminantes del aire deben ser un número" }
  )
  emissionsOfAirPollutants?: number; // tons

  @IsOptional()
  @IsNumber(
    {},
    { message: "La proporción de materiales reciclados debe ser un número" }
  )
  proportionRecycledMaterials?: number; // %

  // === CAMPOS SOCIALES (SOCIAL) ===

  // Occupational Health & Safety
  @IsOptional()
  @IsNumber({}, { message: "Los accidentes laborales deben ser un número" })
  workRelatedAccidents?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: "Los días perdidos por lesiones deben ser un número" }
  )
  daysLostToInjuries?: number;

  // Diversity, Equity & Inclusion
  @IsOptional()
  @IsNumber(
    {},
    { message: "El gasto en proveedores diversos debe ser un número" }
  )
  diverseSupplierSpending?: number; // USD

  @IsOptional()
  @IsNumber(
    {},
    { message: "Los incidentes de discriminación deben ser un número" }
  )
  incidentsOfDiscrimination?: number;

  @IsOptional()
  @IsNumber({}, { message: "La brecha salarial de género debe ser un número" })
  genderPayGap?: number; // %

  @IsOptional()
  @IsNumber(
    {},
    {
      message: "El porcentaje de mujeres en nivel ejecutivo debe ser un número",
    }
  )
  womenInExecutiveLevel?: number; // %

  // Just Transition
  @IsOptional()
  @IsNumber(
    {},
    { message: "Los empleados en recualificación deben ser un número" }
  )
  employeesInReskilling?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: "Las inversiones en reutilización deben ser un número" }
  )
  investmentsInRepurposing?: number; // USD

  // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===

  // Business Ethics
  @IsOptional()
  @IsNumber(
    {},
    {
      message:
        "Las ganancias en jurisdicciones fiscales no cooperativas deben ser un número",
    }
  )
  earningsInNonCooperativeTaxJurisdictions?: number; // %

  @IsOptional()
  collectiveBargainingAgreements?: boolean;

  @IsOptional()
  grievanceHandlingMechanism?: boolean;

  @IsOptional()
  whistleblowerProtection?: boolean;

  // Value Chain
  @IsOptional()
  supplierCodeOfConduct?: boolean;

  @IsOptional()
  @IsNumber(
    {},
    {
      message:
        "Las inversiones que violan las directrices de la OCDE deben ser un número",
    }
  )
  investmentsViolatingOecdGuidelines?: number; // %

  @IsOptional()
  @IsNumber(
    {},
    {
      message:
        "Las inversiones sin prevención de accidentes deben ser un número",
    }
  )
  investmentsWithoutAccidentPrevention?: number; // %

  // === CAMPOS ESG GENERALES ===

  @IsOptional()
  @IsNumber({}, { message: "La puntuación ESG general debe ser un número" })
  overallESGScore?: number; // 0-100

  @IsOptional()
  lastESGAssessment?: string | Date; // Fecha de la última evaluación ESG
}
