import { IsString, IsOptional, IsEnum, IsArray } from "class-validator";

export enum SustainabilityMaturityLevel {
  BEGINNER = "beginner",
  DEVELOPING = "developing",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
  LEADER = "leader",
}

export class CreateCompanyProfileDto {
  @IsString()
  companyName!: string;

  @IsOptional()
  @IsString()
  companyLegalName?: string;

  @IsOptional()
  @IsString()
  taxId?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsString()
  companySize?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  contactEmail?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  contactPerson?: string;

  @IsOptional()
  @IsString()
  contactPosition?: string;

  @IsOptional()
  @IsEnum(SustainabilityMaturityLevel)
  sustainabilityMaturityLevel?: SustainabilityMaturityLevel;

  @IsOptional()
  @IsString()
  sustainabilityBudgetRange?: string;

  @IsOptional()
  @IsString()
  sustainabilityNotes?: string;

  @IsOptional()
  @IsString()
  revenueRange?: string;

  @IsOptional()
  @IsString()
  fundingStage?: string;

  @IsOptional()
  @IsString()
  investmentNeed?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  investmentPurpose?: string[];
}
