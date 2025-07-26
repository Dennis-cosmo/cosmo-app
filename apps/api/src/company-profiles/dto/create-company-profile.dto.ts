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
import { SustainabilityMaturityLevel } from "@cosmo/database";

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
  investmentPurpose?: string[];
}
