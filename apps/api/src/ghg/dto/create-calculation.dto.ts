import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsNumber,
  IsDateString,
  IsOptional,
  IsArray,
  IsUUID,
  Min,
} from "class-validator";
import { Transform } from "class-transformer";

export enum OperationalBoundary {
  OPERATIONAL_CONTROL = "operational_control",
  FINANCIAL_CONTROL = "financial_control",
  EQUITY_SHARE = "equity_share",
}

export enum ReportingStandard {
  GHG_PROTOCOL = "ghg_protocol",
  ISO_14064 = "iso_14064",
  CDP = "cdp",
  TCFD = "tcfd",
  CUSTOM = "custom",
}

export class CreateCalculationDto {
  @ApiProperty({
    description: "Name of the GHG calculation",
    example: "Annual GHG Inventory 2024",
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiPropertyOptional({
    description: "Description of the calculation",
    example: "Complete GHG inventory for fiscal year 2024",
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: "Start date of the reporting period",
    example: "2024-01-01",
  })
  @IsNotEmpty()
  @IsDateString()
  reportingPeriodStart!: string;

  @ApiProperty({
    description: "End date of the reporting period",
    example: "2024-12-31",
  })
  @IsNotEmpty()
  @IsDateString()
  reportingPeriodEnd!: string;

  @ApiPropertyOptional({
    description: "Company name for the calculation",
    example: "Acme Corporation",
  })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional({
    description: "Description of the reporting boundary",
    example: "All owned and operated facilities globally",
  })
  @IsOptional()
  @IsString()
  reportingBoundary?: string;

  @ApiPropertyOptional({
    description: "Operational boundary approach",
    enum: OperationalBoundary,
    example: OperationalBoundary.OPERATIONAL_CONTROL,
  })
  @IsOptional()
  @IsEnum(OperationalBoundary)
  operationalBoundary?: OperationalBoundary;

  @ApiPropertyOptional({
    description: "Reporting standard used",
    enum: ReportingStandard,
    example: ReportingStandard.GHG_PROTOCOL,
  })
  @IsOptional()
  @IsEnum(ReportingStandard)
  reportingStandard?: ReportingStandard;

  @ApiPropertyOptional({
    description: "Annual revenue for intensity calculations",
    example: 10000000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  revenue?: number;

  @ApiPropertyOptional({
    description: "Currency of the revenue",
    example: "USD",
  })
  @IsOptional()
  @IsString()
  revenueCurrency?: string;

  @ApiPropertyOptional({
    description: "Number of employees",
    example: 150,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  numberOfEmployees?: number;

  @ApiPropertyOptional({
    description: "Production volume for intensity calculations",
    example: 50000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  productionVolume?: number;

  @ApiPropertyOptional({
    description: "Unit of production volume",
    example: "units",
  })
  @IsOptional()
  @IsString()
  productionUnit?: string;

  @ApiPropertyOptional({
    description: "Methodology notes and assumptions",
    example: "Used location-based method for Scope 2 emissions",
  })
  @IsOptional()
  @IsString()
  methodologyNotes?: string;

  @ApiPropertyOptional({
    description: "Key assumptions made in the calculation",
    example: { "scope2_method": "location-based", "gwp_source": "AR5" },
  })
  @IsOptional()
  assumptions?: Record<string, any>;

  @ApiPropertyOptional({
    description: "Exclusions from the calculation",
    example: { "scope3_categories": ["15"], "reason": "Not material" },
  })
  @IsOptional()
  exclusions?: Record<string, any>;

  @ApiPropertyOptional({
    description: "Array of activity data IDs to include in calculation",
    example: ["550e8400-e29b-41d4-a716-446655440000"],
  })
  @IsOptional()
  @IsArray()
  @IsUUID(4, { each: true })
  activityDataIds?: string[];

  @ApiPropertyOptional({
    description: "Additional metadata",
    example: { "consultant": "Green Consulting Inc", "version": "1.0" },
  })
  @IsOptional()
  metadata?: Record<string, any>;
}
