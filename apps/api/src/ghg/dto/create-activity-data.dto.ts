import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsNumber,
  IsDateString,
  IsOptional,
  IsUUID,
  Min,
  Max,
} from "class-validator";
import { Transform } from "class-transformer";
import {
  EmissionScope,
  EmissionCategory,
  Unit,
} from "@cosmo/database";

export enum DataInputMethod {
  MANUAL = "manual",
  CSV_UPLOAD = "csv_upload",
  API_INTEGRATION = "api_integration",
  OCR_EXTRACTION = "ocr_extraction",
  IOT_SENSOR = "iot_sensor",
}

export enum DataQuality {
  MEASURED = "measured",
  CALCULATED = "calculated",
  ESTIMATED = "estimated",
  PROXY = "proxy",
}

export class CreateActivityDataDto {
  @ApiProperty({
    description: "Name of the activity data entry",
    example: "Office electricity consumption - Q1 2024",
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiPropertyOptional({
    description: "Detailed description of the activity",
    example: "Electricity consumption for main office building",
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
    example: "2024-03-31",
  })
  @IsNotEmpty()
  @IsDateString()
  reportingPeriodEnd!: string;

  @ApiProperty({
    description: "GHG emission scope",
    enum: EmissionScope,
    example: EmissionScope.SCOPE_2,
  })
  @IsNotEmpty()
  @IsEnum(EmissionScope)
  scope!: EmissionScope;

  @ApiProperty({
    description: "Emission category",
    enum: EmissionCategory,
    example: EmissionCategory.PURCHASED_ELECTRICITY,
  })
  @IsNotEmpty()
  @IsEnum(EmissionCategory)
  category!: EmissionCategory;

  @ApiPropertyOptional({
    description: "Sub-category for additional classification",
    example: "Grid electricity",
  })
  @IsOptional()
  @IsString()
  subCategory?: string;

  @ApiPropertyOptional({
    description: "Type of activity",
    example: "Office electricity",
  })
  @IsOptional()
  @IsString()
  activityType?: string;

  @ApiProperty({
    description: "Amount of activity data",
    example: 15000,
    minimum: 0,
  })
  @IsNotEmpty()
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  activityAmount!: number;

  @ApiProperty({
    description: "Unit of the activity data",
    enum: Unit,
    example: Unit.KWH,
  })
  @IsNotEmpty()
  @IsEnum(Unit)
  activityUnit!: Unit;

  @ApiPropertyOptional({
    description: "Description of the activity unit",
    example: "Kilowatt hours",
  })
  @IsOptional()
  @IsString()
  activityUnitDescription?: string;

  @ApiPropertyOptional({
    description: "ID of the emission factor to use",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @IsOptional()
  @IsUUID()
  emissionFactorId?: string;

  @ApiPropertyOptional({
    description: "Custom emission factor value (kg CO2e per unit)",
    example: 0.233,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  customEmissionFactor?: number;

  @ApiPropertyOptional({
    description: "Source of the custom emission factor",
    example: "Local utility company 2024 report",
  })
  @IsOptional()
  @IsString()
  customEmissionFactorSource?: string;

  @ApiPropertyOptional({
    description: "Name of the facility",
    example: "Main Office Building",
  })
  @IsOptional()
  @IsString()
  facilityName?: string;

  @ApiPropertyOptional({
    description: "Location of the facility",
    example: "123 Business St, City, State",
  })
  @IsOptional()
  @IsString()
  facilityLocation?: string;

  @ApiPropertyOptional({
    description: "Country code (ISO 3166-1 alpha-2)",
    example: "US",
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({
    description: "Region or state",
    example: "California",
  })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({
    description: "Data input method",
    enum: DataInputMethod,
    example: DataInputMethod.MANUAL,
  })
  @IsOptional()
  @IsEnum(DataInputMethod)
  inputMethod?: DataInputMethod;

  @ApiPropertyOptional({
    description: "Quality of the data",
    enum: DataQuality,
    example: DataQuality.MEASURED,
  })
  @IsOptional()
  @IsEnum(DataQuality)
  dataQuality?: DataQuality;

  @ApiPropertyOptional({
    description: "Source of the data",
    example: "Utility bill",
  })
  @IsOptional()
  @IsString()
  dataSource?: string;

  @ApiPropertyOptional({
    description: "Reference to source document",
    example: "invoice_2024_q1.pdf",
  })
  @IsOptional()
  @IsString()
  sourceDocument?: string;

  @ApiPropertyOptional({
    description: "Additional notes",
    example: "Includes all office equipment and lighting",
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: "Additional metadata",
    example: { department: "Operations", cost: 2500 },
  })
  @IsOptional()
  metadata?: Record<string, any>;
}
